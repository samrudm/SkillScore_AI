-- ============================================================================
-- SkillScore AI — Non-Destructive Migration to Genuine Supabase Authentication
-- Run in Supabase Dashboard -> SQL Editor -> Run AFTER 20261202000000_full_skillscore_schema.sql
--
-- SAFETY GUARANTEES:
-- 1. Preserves ALL existing profiles, USNs, roles, departments, attempts,
--    evaluations, allocations, rosters, and attendance records.
-- 2. Adds `user_id UUID UNIQUE REFERENCES auth.users(id)` instead of changing
--    `profiles.id` (TEXT) so no existing foreign-key references break.
-- 3. Does NOT drop `access_password` in this step; see
--    20261208010000_drop_legacy_access_password.sql after verifying migration.
-- ============================================================================

-- 1. Link profiles cleanly to auth.users(id) and track active status
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role_dept ON public.profiles(role, department);
CREATE INDEX IF NOT EXISTS idx_profiles_institution ON public.profiles(institution);

-- 2. Non-destructive backfill: link any existing profiles whose auth_user_id is
-- already a valid auth.users UUID (never deletes or overwrites non-matching rows)
UPDATE public.profiles p
SET
  user_id = u.id,
  updated_at = NOW()
FROM auth.users u
WHERE p.user_id IS NULL
  AND p.auth_user_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND p.auth_user_id::uuid = u.id
  AND NOT EXISTS (SELECT 1 FROM public.profiles p2 WHERE p2.user_id = u.id);

-- Also link confirmed auth.users (such as Dashboard-created Admin accounts) by exact email match
UPDATE public.profiles p
SET
  user_id = u.id,
  auth_user_id = u.id::TEXT,
  updated_at = NOW()
FROM auth.users u
WHERE p.user_id IS NULL
  AND u.email_confirmed_at IS NOT NULL
  AND LOWER(TRIM(p.email)) = LOWER(TRIM(u.email))
  AND NOT EXISTS (SELECT 1 FROM public.profiles p2 WHERE p2.user_id = u.id);

-- 3. SECURITY DEFINER helpers for recursion-free RLS checks against trusted DB state
CREATE OR REPLACE FUNCTION public.current_profile_id()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id
  FROM public.profiles p
  WHERE p.user_id = auth.uid()
    AND p.is_active = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_profile_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.role
  FROM public.profiles p
  WHERE p.user_id = auth.uid()
    AND p.is_active = TRUE
    AND p.credentials_released IS DISTINCT FROM FALSE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_profile_institution()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.institution
  FROM public.profiles p
  WHERE p.user_id = auth.uid()
    AND p.is_active = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_profile_department()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.department
  FROM public.profiles p
  WHERE p.user_id = auth.uid()
    AND p.is_active = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_profile_department_id()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.department_id
  FROM public.profiles p
  WHERE p.user_id = auth.uid()
    AND p.is_active = TRUE
  LIMIT 1;
$$;

-- 4. Anti-escalation trigger: block non-service-role clients from altering
-- privileged identity/authorization columns on public.profiles
CREATE OR REPLACE FUNCTION public.protect_profile_privileged_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Edge Functions and SQL Editor / service_role may manage all columns
  IF auth.role() = 'service_role' OR current_user IN ('postgres', 'supabase_admin') THEN
    NEW.updated_at := NOW();
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    -- Direct browser inserts cannot create admin/hod/teacher accounts or spoof user_id
    RAISE EXCEPTION 'Account creation must run through authorized provisioning endpoints.';
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.id IS DISTINCT FROM OLD.id
      OR NEW.user_id IS DISTINCT FROM OLD.user_id
      OR NEW.auth_user_id IS DISTINCT FROM OLD.auth_user_id
      OR NEW.role IS DISTINCT FROM OLD.role
      OR NEW.institution IS DISTINCT FROM OLD.institution
      OR NEW.credentials_released IS DISTINCT FROM OLD.credentials_released
      OR NEW.provisioned_by_admin IS DISTINCT FROM OLD.provisioned_by_admin
      OR NEW.provisioned_by_hod IS DISTINCT FROM OLD.provisioned_by_hod
      OR NEW.is_active IS DISTINCT FROM OLD.is_active
    THEN
      RAISE EXCEPTION 'Privileged profile attributes cannot be modified directly from client.';
    END IF;

    -- Prevent storing new plaintext access_password values from the client
    NEW.access_password := OLD.access_password;
    NEW.updated_at := NOW();
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_privileged_fields ON public.profiles;
CREATE TRIGGER trg_protect_profile_privileged_fields
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_privileged_fields();

-- 5. Initial Institutional Admin Bootstrap RPC
-- Allows creating ONLY the very first admin profile when zero admins exist in the database.
-- Permanently locks itself once at least one admin profile exists.
CREATE OR REPLACE FUNCTION public.bootstrap_first_admin(
  p_full_name TEXT,
  p_institution TEXT DEFAULT 'P.E.S. College of Engineering, Mandya'
)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_email TEXT;
  v_profile public.profiles;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required before creating an administrator profile.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.profiles WHERE role = 'admin' AND user_id IS NOT NULL) THEN
    RAISE EXCEPTION 'An institutional administrator already exists. Additional admins must be provisioned server-side by an existing administrator.';
  END IF;

  SELECT email INTO v_email FROM auth.users WHERE id = v_uid;
  IF v_email IS NULL THEN
    RAISE EXCEPTION 'Authenticated Supabase Auth user record not found.';
  END IF;

  INSERT INTO public.profiles (
    id,
    user_id,
    auth_user_id,
    full_name,
    email,
    role,
    institution,
    department,
    provisioned_by_admin,
    credentials_released,
    is_active,
    created_at,
    updated_at
  ) VALUES (
    v_uid::TEXT,
    v_uid,
    v_uid::TEXT,
    COALESCE(NULLIF(TRIM(p_full_name), ''), split_part(v_email, '@', 1)),
    LOWER(TRIM(v_email)),
    'admin',
    COALESCE(NULLIF(TRIM(p_institution), ''), 'P.E.S. College of Engineering, Mandya'),
    'Academic Administration',
    TRUE,
    TRUE,
    TRUE,
    NOW(),
    NOW()
  )
  ON CONFLICT (email) DO UPDATE
  SET
    user_id = EXCLUDED.user_id,
    auth_user_id = EXCLUDED.auth_user_id,
    full_name = COALESCE(NULLIF(TRIM(EXCLUDED.full_name), ''), public.profiles.full_name),
    role = 'admin',
    institution = EXCLUDED.institution,
    department = 'Academic Administration',
    provisioned_by_admin = TRUE,
    credentials_released = TRUE,
    is_active = TRUE,
    updated_at = NOW()
  RETURNING * INTO v_profile;

  RETURN v_profile;
END;
$$;

REVOKE ALL ON FUNCTION public.bootstrap_first_admin(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bootstrap_first_admin(TEXT, TEXT) TO authenticated;

-- 6. Strict Row Level Security (RLS) across all 17 tables
-- Remove all legacy permissive policies first
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'departments',
      'profiles',
      'courses',
      'syllabus_units',
      'course_outcomes',
      'challenges',
      'challenge_attempts',
      'student_actions',
      'submissions',
      'evaluations',
      'student_competencies',
      'recommendations',
      'supervised_labs',
      'supervised_lab_submissions',
      'faculty_allocations',
      'class_roster_students',
      'attendance_sessions'
    ])
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "skillscore_open_access" ON public.%I;', tbl);
  END LOOP;
END $$;

-- ---------------------------------------------------------------------------
-- 6A. profiles RLS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_select_self" ON public.profiles;
CREATE POLICY "profiles_select_self" ON public.profiles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "profiles_select_admin_institution" ON public.profiles;
CREATE POLICY "profiles_select_admin_institution" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    public.current_profile_role() = 'admin'
    AND institution = public.current_profile_institution()
  );

DROP POLICY IF EXISTS "profiles_select_faculty_hod_scope" ON public.profiles;
CREATE POLICY "profiles_select_faculty_hod_scope" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    public.current_profile_role() IN ('teacher', 'hod')
    AND institution = public.current_profile_institution()
    AND (
      role = 'student'
      OR department = public.current_profile_department()
      OR department_id = public.current_profile_department_id()
    )
  );

DROP POLICY IF EXISTS "profiles_select_student_department_faculty" ON public.profiles;
CREATE POLICY "profiles_select_student_department_faculty" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    public.current_profile_role() = 'student'
    AND institution = public.current_profile_institution()
    AND role IN ('teacher', 'hod')
  );

DROP POLICY IF EXISTS "profiles_update_self_safe" ON public.profiles;
CREATE POLICY "profiles_update_self_safe" ON public.profiles
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND is_active = TRUE)
  WITH CHECK (user_id = auth.uid());

-- Privileged inserts/deletes & role updates happen only via Edge Function (service_role)

-- ---------------------------------------------------------------------------
-- 6B. departments & courses & syllabus_units & course_outcomes
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "departments_select_authenticated" ON public.departments;
CREATE POLICY "departments_select_authenticated" ON public.departments
  FOR SELECT TO authenticated
  USING (public.current_profile_role() IS NOT NULL);

DROP POLICY IF EXISTS "departments_admin_write" ON public.departments;
CREATE POLICY "departments_admin_write" ON public.departments
  FOR ALL TO authenticated
  USING (public.current_profile_role() = 'admin')
  WITH CHECK (public.current_profile_role() = 'admin');

DROP POLICY IF EXISTS "courses_select_authenticated" ON public.courses;
CREATE POLICY "courses_select_authenticated" ON public.courses
  FOR SELECT TO authenticated
  USING (public.current_profile_role() IS NOT NULL);

DROP POLICY IF EXISTS "courses_staff_write" ON public.courses;
CREATE POLICY "courses_staff_write" ON public.courses
  FOR ALL TO authenticated
  USING (public.current_profile_role() IN ('admin', 'hod', 'teacher'))
  WITH CHECK (public.current_profile_role() IN ('admin', 'hod', 'teacher'));

DROP POLICY IF EXISTS "syllabus_units_select_authenticated" ON public.syllabus_units;
CREATE POLICY "syllabus_units_select_authenticated" ON public.syllabus_units
  FOR SELECT TO authenticated
  USING (public.current_profile_role() IS NOT NULL);

DROP POLICY IF EXISTS "syllabus_units_staff_write" ON public.syllabus_units;
CREATE POLICY "syllabus_units_staff_write" ON public.syllabus_units
  FOR ALL TO authenticated
  USING (public.current_profile_role() IN ('admin', 'hod', 'teacher'))
  WITH CHECK (public.current_profile_role() IN ('admin', 'hod', 'teacher'));

DROP POLICY IF EXISTS "course_outcomes_select_authenticated" ON public.course_outcomes;
CREATE POLICY "course_outcomes_select_authenticated" ON public.course_outcomes
  FOR SELECT TO authenticated
  USING (public.current_profile_role() IS NOT NULL);

DROP POLICY IF EXISTS "course_outcomes_staff_write" ON public.course_outcomes;
CREATE POLICY "course_outcomes_staff_write" ON public.course_outcomes
  FOR ALL TO authenticated
  USING (public.current_profile_role() IN ('admin', 'hod', 'teacher'))
  WITH CHECK (public.current_profile_role() IN ('admin', 'hod', 'teacher'));

-- ---------------------------------------------------------------------------
-- 6C. challenges
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "challenges_select_scoped" ON public.challenges;
CREATE POLICY "challenges_select_scoped" ON public.challenges
  FOR SELECT TO authenticated
  USING (
    public.current_profile_role() IN ('admin', 'hod', 'teacher')
    OR (public.current_profile_role() = 'student' AND status = 'published')
  );

DROP POLICY IF EXISTS "challenges_staff_write" ON public.challenges;
CREATE POLICY "challenges_staff_write" ON public.challenges
  FOR ALL TO authenticated
  USING (public.current_profile_role() IN ('admin', 'hod', 'teacher'))
  WITH CHECK (public.current_profile_role() IN ('admin', 'hod', 'teacher'));

-- ---------------------------------------------------------------------------
-- 6D. challenge_attempts, student_actions, submissions, evaluations
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "attempts_select_scoped" ON public.challenge_attempts;
CREATE POLICY "attempts_select_scoped" ON public.challenge_attempts
  FOR SELECT TO authenticated
  USING (
    student_id = public.current_profile_id()
    OR student_id = auth.uid()::TEXT
    OR public.current_profile_role() IN ('admin', 'hod', 'teacher')
  );

DROP POLICY IF EXISTS "attempts_insert_student_self" ON public.challenge_attempts;
CREATE POLICY "attempts_insert_student_self" ON public.challenge_attempts
  FOR INSERT TO authenticated
  WITH CHECK (
    student_id = public.current_profile_id()
    OR student_id = auth.uid()::TEXT
    OR public.current_profile_role() IN ('admin', 'hod', 'teacher')
  );

DROP POLICY IF EXISTS "attempts_update_scoped" ON public.challenge_attempts;
CREATE POLICY "attempts_update_scoped" ON public.challenge_attempts
  FOR UPDATE TO authenticated
  USING (
    student_id = public.current_profile_id()
    OR student_id = auth.uid()::TEXT
    OR public.current_profile_role() IN ('admin', 'hod', 'teacher')
  )
  WITH CHECK (
    student_id = public.current_profile_id()
    OR student_id = auth.uid()::TEXT
    OR public.current_profile_role() IN ('admin', 'hod', 'teacher')
  );

DROP POLICY IF EXISTS "actions_scoped_access" ON public.student_actions;
CREATE POLICY "actions_scoped_access" ON public.student_actions
  FOR ALL TO authenticated
  USING (
    public.current_profile_role() IN ('admin', 'hod', 'teacher')
    OR EXISTS (
      SELECT 1 FROM public.challenge_attempts a
      WHERE a.id = attempt_id
        AND (a.student_id = public.current_profile_id() OR a.student_id = auth.uid()::TEXT)
    )
  )
  WITH CHECK (
    public.current_profile_role() IN ('admin', 'hod', 'teacher')
    OR EXISTS (
      SELECT 1 FROM public.challenge_attempts a
      WHERE a.id = attempt_id
        AND (a.student_id = public.current_profile_id() OR a.student_id = auth.uid()::TEXT)
    )
  );

DROP POLICY IF EXISTS "submissions_scoped_access" ON public.submissions;
CREATE POLICY "submissions_scoped_access" ON public.submissions
  FOR ALL TO authenticated
  USING (
    public.current_profile_role() IN ('admin', 'hod', 'teacher')
    OR EXISTS (
      SELECT 1 FROM public.challenge_attempts a
      WHERE a.id = attempt_id
        AND (a.student_id = public.current_profile_id() OR a.student_id = auth.uid()::TEXT)
    )
  )
  WITH CHECK (
    public.current_profile_role() IN ('admin', 'hod', 'teacher')
    OR EXISTS (
      SELECT 1 FROM public.challenge_attempts a
      WHERE a.id = attempt_id
        AND (a.student_id = public.current_profile_id() OR a.student_id = auth.uid()::TEXT)
    )
  );

DROP POLICY IF EXISTS "evaluations_select_scoped" ON public.evaluations;
CREATE POLICY "evaluations_select_scoped" ON public.evaluations
  FOR SELECT TO authenticated
  USING (
    public.current_profile_role() IN ('admin', 'hod', 'teacher')
    OR EXISTS (
      SELECT 1 FROM public.challenge_attempts a
      WHERE a.id = attempt_id
        AND (a.student_id = public.current_profile_id() OR a.student_id = auth.uid()::TEXT)
    )
  );

DROP POLICY IF EXISTS "evaluations_write_scoped" ON public.evaluations;
CREATE POLICY "evaluations_write_scoped" ON public.evaluations
  FOR ALL TO authenticated
  USING (
    public.current_profile_role() IN ('admin', 'hod', 'teacher')
    OR EXISTS (
      SELECT 1 FROM public.challenge_attempts a
      WHERE a.id = attempt_id
        AND (a.student_id = public.current_profile_id() OR a.student_id = auth.uid()::TEXT)
    )
  )
  WITH CHECK (
    public.current_profile_role() IN ('admin', 'hod', 'teacher')
    OR EXISTS (
      SELECT 1 FROM public.challenge_attempts a
      WHERE a.id = attempt_id
        AND (a.student_id = public.current_profile_id() OR a.student_id = auth.uid()::TEXT)
    )
  );

-- ---------------------------------------------------------------------------
-- 6E. student_competencies & recommendations
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "competencies_scoped_access" ON public.student_competencies;
CREATE POLICY "competencies_scoped_access" ON public.student_competencies
  FOR ALL TO authenticated
  USING (
    student_id = public.current_profile_id()
    OR student_id = auth.uid()::TEXT
    OR public.current_profile_role() IN ('admin', 'hod', 'teacher')
  )
  WITH CHECK (
    student_id = public.current_profile_id()
    OR student_id = auth.uid()::TEXT
    OR public.current_profile_role() IN ('admin', 'hod', 'teacher')
  );

DROP POLICY IF EXISTS "recommendations_scoped_access" ON public.recommendations;
CREATE POLICY "recommendations_scoped_access" ON public.recommendations
  FOR ALL TO authenticated
  USING (
    student_id = public.current_profile_id()
    OR student_id = auth.uid()::TEXT
    OR public.current_profile_role() IN ('admin', 'hod', 'teacher')
  )
  WITH CHECK (
    student_id = public.current_profile_id()
    OR student_id = auth.uid()::TEXT
    OR public.current_profile_role() IN ('admin', 'hod', 'teacher')
  );

-- ---------------------------------------------------------------------------
-- 6F. supervised_labs & supervised_lab_submissions
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "supervised_labs_select" ON public.supervised_labs;
CREATE POLICY "supervised_labs_select" ON public.supervised_labs
  FOR SELECT TO authenticated
  USING (public.current_profile_role() IS NOT NULL);

DROP POLICY IF EXISTS "supervised_labs_staff_write" ON public.supervised_labs;
CREATE POLICY "supervised_labs_staff_write" ON public.supervised_labs
  FOR ALL TO authenticated
  USING (public.current_profile_role() IN ('admin', 'hod', 'teacher'))
  WITH CHECK (public.current_profile_role() IN ('admin', 'hod', 'teacher'));

DROP POLICY IF EXISTS "supervised_subs_scoped" ON public.supervised_lab_submissions;
CREATE POLICY "supervised_subs_scoped" ON public.supervised_lab_submissions
  FOR ALL TO authenticated
  USING (
    student_id = public.current_profile_id()
    OR student_id = auth.uid()::TEXT
    OR public.current_profile_role() IN ('admin', 'hod', 'teacher')
  )
  WITH CHECK (
    student_id = public.current_profile_id()
    OR student_id = auth.uid()::TEXT
    OR public.current_profile_role() IN ('admin', 'hod', 'teacher')
  );

-- ---------------------------------------------------------------------------
-- 6G. faculty_allocations, class_roster_students, attendance_sessions
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "allocations_select_authenticated" ON public.faculty_allocations;
CREATE POLICY "allocations_select_authenticated" ON public.faculty_allocations
  FOR SELECT TO authenticated
  USING (public.current_profile_role() IS NOT NULL);

DROP POLICY IF EXISTS "allocations_hod_admin_write" ON public.faculty_allocations;
CREATE POLICY "allocations_hod_admin_write" ON public.faculty_allocations
  FOR ALL TO authenticated
  USING (public.current_profile_role() IN ('admin', 'hod'))
  WITH CHECK (public.current_profile_role() IN ('admin', 'hod'));

DROP POLICY IF EXISTS "roster_select_scoped" ON public.class_roster_students;
CREATE POLICY "roster_select_scoped" ON public.class_roster_students
  FOR SELECT TO authenticated
  USING (
    public.current_profile_role() IN ('admin', 'hod', 'teacher')
    OR profile_id = public.current_profile_id()
    OR profile_id = auth.uid()::TEXT
  );

DROP POLICY IF EXISTS "roster_hod_admin_write" ON public.class_roster_students;
CREATE POLICY "roster_hod_admin_write" ON public.class_roster_students
  FOR ALL TO authenticated
  USING (public.current_profile_role() IN ('admin', 'hod'))
  WITH CHECK (public.current_profile_role() IN ('admin', 'hod'));

DROP POLICY IF EXISTS "attendance_select_authenticated" ON public.attendance_sessions;
CREATE POLICY "attendance_select_authenticated" ON public.attendance_sessions
  FOR SELECT TO authenticated
  USING (public.current_profile_role() IS NOT NULL);

DROP POLICY IF EXISTS "attendance_staff_write" ON public.attendance_sessions;
CREATE POLICY "attendance_staff_write" ON public.attendance_sessions
  FOR ALL TO authenticated
  USING (public.current_profile_role() IN ('admin', 'hod', 'teacher'))
  WITH CHECK (public.current_profile_role() IN ('admin', 'hod', 'teacher'));
