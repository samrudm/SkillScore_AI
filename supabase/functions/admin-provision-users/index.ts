// @ts-nocheck — Runs in Supabase Deno Edge Runtime
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function normalizeEmail(email: string): string {
  return (email || '').trim().toLowerCase();
}

function sameDept(
  aName: string | undefined,
  aId: string | undefined,
  bName: string | undefined,
  bId: string | undefined
): boolean {
  if (aId && bId && aId === bId) return true;
  if (aName && bName && aName.trim().toLowerCase() === bName.trim().toLowerCase()) return true;
  return false;
}

async function findAuthUserByEmail(adminClient: any, email: string) {
  const target = normalizeEmail(email);
  let page = 1;
  const perPage = 1000;
  while (page <= 10) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage });
    if (error || !data?.users?.length) break;
    const match = data.users.find((u: any) => normalizeEmail(u.email) === target);
    if (match) return match;
    if (data.users.length < perPage) break;
    page++;
  }
  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
      return jsonResponse({ error: 'Server configuration error: missing Supabase environment secrets.' }, 500);
    }

    const authHeader = req.headers.get('Authorization') || '';
    const jwt = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!jwt) {
      return jsonResponse({ error: 'Unauthorized: missing Bearer access token.' }, 401);
    }

    // 1. Verify caller identity using user-scoped JWT
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${jwt}` } },
      auth: { persistSession: false },
    });

    const { data: callerAuth, error: callerAuthErr } = await userClient.auth.getUser(jwt);
    if (callerAuthErr || !callerAuth?.user) {
      return jsonResponse({ error: 'Unauthorized: invalid or expired Supabase session.' }, 401);
    }

    // 2. Initialize privileged server-side admin client
    const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // 3. Verify caller role from trusted public.profiles table (never trust client headers/localStorage)
    const { data: callerProfile, error: callerProfErr } = await adminClient
      .from('profiles')
      .select('*')
      .eq('user_id', callerAuth.user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (callerProfErr || !callerProfile) {
      return jsonResponse({ error: 'Forbidden: active caller profile not found.' }, 403);
    }

    if (callerProfile.credentials_released === false) {
      return jsonResponse({ error: 'Forbidden: caller account is pending HOD finalization.' }, 403);
    }

    const payload = await req.json();
    const action = payload?.action;

    if (action === 'ping') {
      return jsonResponse({
        ok: true,
        callerId: callerProfile.id,
        callerRole: callerProfile.role,
        callerEmail: callerProfile.email,
      });
    }

    // -------------------------------------------------------------------------
    // ACTION: create_staff_batch (Admin only)
    // -------------------------------------------------------------------------
    if (action === 'create_staff_batch') {
      if (callerProfile.role !== 'admin') {
        return jsonResponse({ error: 'Forbidden: only Administrators may provision teaching staff.' }, 403);
      }

      const { departmentId, departmentName, institution, staffRows } = payload;
      if (!Array.isArray(staffRows) || staffRows.length === 0) {
        return jsonResponse({ error: 'staffRows array is required.' }, 400);
      }

      const { data: existingDeptStaff } = await adminClient
        .from('profiles')
        .select('id, role, department, department_id')
        .in('role', ['hod', 'teacher'])
        .eq('department', departmentName);

      const hasFinalizedHod = Boolean(
        (existingDeptStaff || []).some(
          (s: any) => s.role === 'hod' && sameDept(s.department, s.department_id, departmentName, departmentId)
        )
      );

      const createdProfiles: any[] = [];
      const oneTimeCredentials: any[] = [];
      const errors: string[] = [];

      for (const row of staffRows) {
        const email = normalizeEmail(row.email);
        const password = String(row.password || '').trim();
        const fullName = String(row.full_name || '').trim();
        if (!email || !password || !fullName) {
          errors.push(`Skipped invalid row for "${fullName || email || 'unknown'}".`);
          continue;
        }

        // Reject duplicate already-linked Auth profile
        const { data: existingProfile } = await adminClient
          .from('profiles')
          .select('*')
          .eq('email', email)
          .maybeSingle();

        if (existingProfile?.user_id) {
          errors.push(`Account already exists in Supabase Auth for ${email}.`);
          continue;
        }

        const targetRole = existingProfile?.role === 'hod' ? 'hod' : 'teacher';
        const { data: authData, error: createAuthErr } = await adminClient.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: {
            full_name: fullName,
            role: targetRole,
            department: departmentName,
            institution: institution || callerProfile.institution,
          },
        });

        if (createAuthErr || !authData?.user) {
          errors.push(`Auth creation failed for ${email}: ${createAuthErr?.message || 'Unknown error'}`);
          continue;
        }

        const authUid = authData.user.id;
        const profileRecord = {
          id: existingProfile?.id || authUid,
          user_id: authUid,
          auth_user_id: authUid,
          full_name: fullName,
          email,
          role: targetRole,
          institution: institution || callerProfile.institution,
          department: departmentName,
          department_id: departmentId || null,
          designation: String(row.designation || 'Assistant Professor').trim(),
          phone: row.phone ? String(row.phone).trim() : null,
          personal_email: row.personal_email ? normalizeEmail(row.personal_email) : null,
          provisioned_by_admin: true,
          credentials_released: hasFinalizedHod,
          is_active: true,
          created_at: existingProfile?.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const { data: savedProfile, error: profErr } = await adminClient
          .from('profiles')
          .upsert(profileRecord, { onConflict: 'id' })
          .select()
          .single();

        if (profErr) {
          // Compensating rollback to avoid orphaned auth user
          await adminClient.auth.admin.deleteUser(authUid);
          errors.push(`Profile creation failed for ${email}: ${profErr.message}`);
          continue;
        }

        createdProfiles.push(savedProfile);
        oneTimeCredentials.push({
          id: savedProfile.id,
          full_name: savedProfile.full_name,
          role: savedProfile.role,
          department: savedProfile.department,
          designation: savedProfile.designation,
          phone: savedProfile.phone,
          personal_email: savedProfile.personal_email,
          email: savedProfile.email,
          temporary_password: password,
          credentials_released: savedProfile.credentials_released,
        });
      }

      return jsonResponse({
        success: createdProfiles.length > 0 || errors.length === 0,
        profiles: createdProfiles,
        oneTimeCredentials,
        errors,
      });
    }

    // -------------------------------------------------------------------------
    // ACTION: create_students_batch (Admin OR HOD within own department)
    // -------------------------------------------------------------------------
    if (action === 'create_students_batch') {
      if (callerProfile.role !== 'admin' && callerProfile.role !== 'hod') {
        return jsonResponse({ error: 'Forbidden: only Admin or Department HOD can enroll students.' }, 403);
      }

      const { departmentId, departmentName, institution, semester, section, students } = payload;
      if (
        callerProfile.role === 'hod' &&
        !sameDept(callerProfile.department, callerProfile.department_id, departmentName, departmentId)
      ) {
        return jsonResponse({ error: 'Forbidden: HOD can only provision students in their own department.' }, 403);
      }

      if (!Array.isArray(students) || students.length === 0) {
        return jsonResponse({ error: 'students array is required.' }, 400);
      }

      const createdProfiles: any[] = [];
      const rosterEntries: any[] = [];
      const oneTimeCredentials: any[] = [];
      const errors: string[] = [];

      for (const row of students) {
        const email = normalizeEmail(row.email);
        const password = String(row.password || '').trim();
        const fullName = String(row.full_name || '').trim();
        const usn = String(row.usn || '').trim().toUpperCase();

        if (!email || !password || !fullName) {
          errors.push(`Skipped invalid student row for "${fullName || email || usn || 'unknown'}".`);
          continue;
        }

        const { data: existingProfile } = await adminClient
          .from('profiles')
          .select('*')
          .eq('email', email)
          .maybeSingle();

        if (existingProfile?.user_id) {
          errors.push(`Student account already exists in Supabase Auth for ${email}.`);
          continue;
        }

        const { data: authData, error: createAuthErr } = await adminClient.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: {
            full_name: fullName,
            role: 'student',
            department: departmentName,
            semester: String(semester || '7'),
            section: String(section || 'A').toUpperCase(),
            usn,
            institution: institution || callerProfile.institution,
          },
        });

        if (createAuthErr || !authData?.user) {
          errors.push(`Auth creation failed for ${email}: ${createAuthErr?.message || 'Unknown error'}`);
          continue;
        }

        const authUid = authData.user.id;
        const profileId = existingProfile?.id || authUid;

        const profileRecord = {
          id: profileId,
          user_id: authUid,
          auth_user_id: authUid,
          full_name: fullName,
          email,
          role: 'student',
          institution: institution || callerProfile.institution,
          department: departmentName,
          department_id: departmentId || null,
          semester: String(semester || '7'),
          section: String(section || 'A').toUpperCase(),
          usn: usn || null,
          phone: row.phone ? String(row.phone).trim() : null,
          personal_email: row.personal_email ? normalizeEmail(row.personal_email) : null,
          provisioned_by_hod: true,
          credentials_released: true,
          is_active: true,
          created_at: existingProfile?.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const { data: savedProfile, error: profErr } = await adminClient
          .from('profiles')
          .upsert(profileRecord, { onConflict: 'id' })
          .select()
          .single();

        if (profErr) {
          await adminClient.auth.admin.deleteUser(authUid);
          errors.push(`Profile insert failed for ${email}: ${profErr.message}`);
          continue;
        }

        const rosterId = `roster-${departmentId || departmentName}-sem${semester}-sec${String(
          section || 'A'
        ).toUpperCase()}-${usn || profileId}`;

        const rosterRecord = {
          id: rosterId,
          department: departmentName,
          department_id: departmentId || null,
          semester: String(semester || '7'),
          section: String(section || 'A').toUpperCase(),
          usn: usn || 'STUDENT',
          full_name: fullName,
          email,
          profile_id: profileId,
          created_at: new Date().toISOString(),
        };

        const { data: savedRoster, error: rosterErr } = await adminClient
          .from('class_roster_students')
          .upsert(rosterRecord, { onConflict: 'id' })
          .select()
          .single();

        if (rosterErr) {
          errors.push(`Roster entry failed for ${email}: ${rosterErr.message}`);
        } else if (savedRoster) {
          rosterEntries.push(savedRoster);
        }

        createdProfiles.push(savedProfile);
        oneTimeCredentials.push({
          id: savedProfile.id,
          full_name: savedProfile.full_name,
          usn: savedProfile.usn || '',
          semester: savedProfile.semester || '',
          section: savedProfile.section || '',
          email: savedProfile.email,
          temporary_password: password,
          phone: savedProfile.phone || '',
          personal_email: savedProfile.personal_email || '',
        });
      }

      return jsonResponse({
        success: createdProfiles.length > 0 || errors.length === 0,
        profiles: createdProfiles,
        rosterEntries,
        oneTimeCredentials,
        errors,
      });
    }

    // -------------------------------------------------------------------------
    // ACTION: finalize_hod_and_unlock_dept (Admin only)
    // -------------------------------------------------------------------------
    if (action === 'finalize_hod_and_unlock_dept') {
      if (callerProfile.role !== 'admin') {
        return jsonResponse({ error: 'Forbidden: only Administrators can finalize HOD appointments.' }, 403);
      }

      const { targetProfileId, departmentId, departmentName } = payload;
      const { data: targetProfile, error: targetErr } = await adminClient
        .from('profiles')
        .select('*')
        .eq('id', targetProfileId)
        .single();

      if (targetErr || !targetProfile) {
        return jsonResponse({ error: 'Target teaching staff profile not found.' }, 404);
      }

      const { data: deptMembers } = await adminClient
        .from('profiles')
        .select('*')
        .in('role', ['teacher', 'hod'])
        .eq('institution', callerProfile.institution);

      const scopedMembers = (deptMembers || []).filter((m: any) =>
        sameDept(m.department, m.department_id, departmentName || targetProfile.department, departmentId || targetProfile.department_id)
      );

      for (const member of scopedMembers) {
        const nextRole = member.id === targetProfile.id ? 'hod' : 'teacher';
        const nextDesignation =
          member.id === targetProfile.id
            ? member.designation || 'Professor & Head of Department'
            : member.designation;

        await adminClient
          .from('profiles')
          .update({
            role: nextRole,
            designation: nextDesignation,
            credentials_released: true,
            updated_at: new Date().toISOString(),
          })
          .eq('id', member.id);

        if (member.user_id) {
          await adminClient.auth.admin
            .updateUserById(member.user_id, {
              user_metadata: {
                full_name: member.full_name,
                role: nextRole,
                department: member.department,
                institution: member.institution,
              },
            })
            .catch(() => {});
        }
      }

      if (departmentId) {
        await adminClient
          .from('departments')
          .update({ hod_name: targetProfile.full_name })
          .eq('id', departmentId);
      }

      return jsonResponse({
        success: true,
        hodProfileId: targetProfile.id,
        hodName: targetProfile.full_name,
        unlockedCount: scopedMembers.length,
      });
    }

    // -------------------------------------------------------------------------
    // ACTION: release_pending_teachers (Admin only)
    // -------------------------------------------------------------------------
    if (action === 'release_pending_teachers') {
      if (callerProfile.role !== 'admin') {
        return jsonResponse({ error: 'Forbidden: only Administrators can unlock staff credentials.' }, 403);
      }

      const { departmentId, departmentName } = payload;
      const { data: deptMembers } = await adminClient
        .from('profiles')
        .select('id, role, department, department_id, credentials_released')
        .in('role', ['teacher', 'hod'])
        .eq('institution', callerProfile.institution);

      const scoped = (deptMembers || []).filter((m: any) =>
        sameDept(m.department, m.department_id, departmentName, departmentId)
      );
      if (!scoped.some((m: any) => m.role === 'hod')) {
        return jsonResponse({ error: 'Finalize a department HOD before unlocking teacher logins.' }, 400);
      }

      let updated = 0;
      for (const m of scoped) {
        if (m.credentials_released === false) {
          await adminClient
            .from('profiles')
            .update({ credentials_released: true, updated_at: new Date().toISOString() })
            .eq('id', m.id);
          updated++;
        }
      }

      return jsonResponse({ success: true, unlockedCount: updated });
    }

    // -------------------------------------------------------------------------
    // ACTION: delete_user_account (Admin only, or HOD for own-dept students)
    // -------------------------------------------------------------------------
    if (action === 'delete_user_account') {
      const { targetProfileId } = payload;
      if (!targetProfileId) {
        return jsonResponse({ error: 'targetProfileId is required.' }, 400);
      }

      const { data: targetProfile, error: findErr } = await adminClient
        .from('profiles')
        .select('*')
        .eq('id', targetProfileId)
        .maybeSingle();

      if (findErr || !targetProfile) {
        return jsonResponse({ error: 'Target profile not found.' }, 404);
      }

      if (targetProfile.id === callerProfile.id || targetProfile.user_id === callerAuth.user.id) {
        return jsonResponse({ error: 'Cannot delete the currently signed-in account.' }, 400);
      }

      if (callerProfile.role === 'hod') {
        if (
          targetProfile.role !== 'student' ||
          !sameDept(
            callerProfile.department,
            callerProfile.department_id,
            targetProfile.department,
            targetProfile.department_id
          )
        ) {
          return jsonResponse({ error: 'Forbidden: HOD can only delete students in their own department.' }, 403);
        }
      } else if (callerProfile.role !== 'admin') {
        return jsonResponse({ error: 'Forbidden: only Administrators can delete user accounts.' }, 403);
      }

      await adminClient.from('class_roster_students').delete().eq('profile_id', targetProfile.id);

      const { error: delProfErr } = await adminClient
        .from('profiles')
        .delete()
        .eq('id', targetProfile.id);

      if (delProfErr) {
        return jsonResponse({ error: `Failed to delete profile: ${delProfErr.message}` }, 500);
      }

      if (targetProfile.user_id) {
        const { error: delAuthErr } = await adminClient.auth.admin.deleteUser(targetProfile.user_id);
        if (delAuthErr) {
          return jsonResponse({
            success: true,
            warning: `Profile removed, but Auth deletion returned: ${delAuthErr.message}`,
          });
        }
      }

      return jsonResponse({ success: true });
    }

    // -------------------------------------------------------------------------
    // ACTION: reset_user_password (Admin for institution staff/students; HOD for own-dept students)
    // Issues a fresh one-time password directly via Supabase Auth Admin API.
    // Never stores plaintext password in profiles or logs.
    // -------------------------------------------------------------------------
    if (action === 'reset_user_password') {
      const { targetProfileId } = payload;
      if (!targetProfileId) {
        return jsonResponse({ error: 'targetProfileId is required.' }, 400);
      }

      const { data: targetProfile, error: findErr } = await adminClient
        .from('profiles')
        .select('*')
        .eq('id', targetProfileId)
        .maybeSingle();

      if (findErr || !targetProfile) {
        return jsonResponse({ error: 'Target user profile not found.' }, 404);
      }

      if (!targetProfile.user_id) {
        return jsonResponse({ error: 'This legacy profile is not linked to Supabase Auth yet. Run Migrate Legacy Auth first.' }, 400);
      }

      if (callerProfile.role === 'hod') {
        if (
          targetProfile.role !== 'student' ||
          !sameDept(
            callerProfile.department,
            callerProfile.department_id,
            targetProfile.department,
            targetProfile.department_id
          )
        ) {
          return jsonResponse({ error: 'Forbidden: HOD can only reset passwords for students in their own department.' }, 403);
        }
      } else if (callerProfile.role !== 'admin') {
        return jsonResponse({ error: 'Forbidden: only Admin or Department HOD can reset user passwords.' }, 403);
      }

      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
      let suffix = '';
      const bytes = new Uint8Array(6);
      crypto.getRandomValues(bytes);
      for (const b of bytes) {
        suffix += chars[b % chars.length];
      }
      const newTempPassword = `Pes@${suffix}9`;

      const { error: updErr } = await adminClient.auth.admin.updateUserById(targetProfile.user_id, {
        password: newTempPassword,
      });

      if (updErr) {
        return jsonResponse({ error: `Failed to update Supabase Auth password: ${updErr.message}` }, 500);
      }

      return jsonResponse({
        success: true,
        oneTimeCredential: {
          id: targetProfile.id,
          full_name: targetProfile.full_name,
          email: targetProfile.email,
          temporary_password: newTempPassword,
          role: targetProfile.role,
          department: targetProfile.department,
          designation: targetProfile.designation,
          semester: targetProfile.semester,
          section: targetProfile.section,
          usn: targetProfile.usn,
          phone: targetProfile.phone,
          personal_email: targetProfile.personal_email,
          credentials_released: targetProfile.credentials_released,
        },
      });
    }

    // -------------------------------------------------------------------------
    // ACTION: migrate_legacy_profiles (Admin only, server-side only)
    // Never exposes plaintext access_password values to frontend callers.
    // -------------------------------------------------------------------------
    if (action === 'migrate_legacy_profiles') {
      if (callerProfile.role !== 'admin') {
        return jsonResponse({ error: 'Forbidden: only Administrators can run auth migration.' }, 403);
      }

      const { data: legacyRows, error: legacyErr } = await adminClient
        .from('profiles')
        .select('*')
        .is('user_id', null);

      if (legacyErr) {
        return jsonResponse({ error: `Failed to query legacy profiles: ${legacyErr.message}` }, 500);
      }

      let linkedExistingAuth = 0;
      let migratedWithNewAuth = 0;
      let needsPasswordReset = 0;
      const errors: string[] = [];

      for (const row of legacyRows || []) {
        const email = normalizeEmail(row.email);
        if (!email) {
          errors.push(`Skipped profile ${row.id} with missing email.`);
          continue;
        }

        const existingAuth = await findAuthUserByEmail(adminClient, email);
        if (existingAuth) {
          const { error: linkErr } = await adminClient
            .from('profiles')
            .update({
              user_id: existingAuth.id,
              auth_user_id: existingAuth.id,
              access_password: null,
              updated_at: new Date().toISOString(),
            })
            .eq('id', row.id);

          if (linkErr) {
            errors.push(`Failed linking ${email}: ${linkErr.message}`);
          } else {
            linkedExistingAuth++;
          }
          continue;
        }

        const legacyPassword = typeof row.access_password === 'string' ? row.access_password.trim() : '';
        if (legacyPassword.length >= 6) {
          const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
            email,
            password: legacyPassword,
            email_confirm: true,
            user_metadata: {
              full_name: row.full_name,
              role: row.role,
              department: row.department,
              institution: row.institution,
              semester: row.semester,
              section: row.section,
              usn: row.usn,
            },
          });

          if (createErr || !created?.user) {
            errors.push(`Migration createUser failed for ${email}: ${createErr?.message || 'Unknown'}`);
            continue;
          }

          const { error: updErr } = await adminClient
            .from('profiles')
            .update({
              user_id: created.user.id,
              auth_user_id: created.user.id,
              access_password: null,
              updated_at: new Date().toISOString(),
            })
            .eq('id', row.id);

          if (updErr) {
            await adminClient.auth.admin.deleteUser(created.user.id);
            errors.push(`Rollback migration for ${email}: ${updErr.message}`);
          } else {
            migratedWithNewAuth++;
          }
        } else {
          // No valid legacy password: create Auth user with random unexposed password & send reset
          const randomSecret = crypto.randomUUID() + '!A9a';
          const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
            email,
            password: randomSecret,
            email_confirm: true,
            user_metadata: {
              full_name: row.full_name,
              role: row.role,
              department: row.department,
              institution: row.institution,
            },
          });

          if (createErr || !created?.user) {
            errors.push(`Failed creating reset-pending Auth user for ${email}: ${createErr?.message || 'Unknown'}`);
            continue;
          }

          const { error: updErr } = await adminClient
            .from('profiles')
            .update({
              user_id: created.user.id,
              auth_user_id: created.user.id,
              access_password: null,
              updated_at: new Date().toISOString(),
            })
            .eq('id', row.id);

          if (updErr) {
            await adminClient.auth.admin.deleteUser(created.user.id);
            errors.push(`Rollback reset-pending user ${email}: ${updErr.message}`);
          } else {
            needsPasswordReset++;
          }
        }
      }

      return jsonResponse({
        success: errors.length === 0,
        totalInspected: (legacyRows || []).length,
        linkedExistingAuth,
        migratedWithNewAuth,
        needsPasswordReset,
        errors,
      });
    }

    return jsonResponse({ error: `Unsupported action: ${action}` }, 400);
  } catch (err: any) {
    return jsonResponse({ error: err?.message || 'Unexpected Edge Function error.' }, 500);
  }
});
