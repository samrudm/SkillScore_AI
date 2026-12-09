-- ============================================================================
-- SkillScore AI — Post-Verification Legacy Plaintext Password Cleanup
--
-- WARNING: RUN ONLY AFTER:
--   1. Deploying supabase/functions/admin-provision-users
--   2. Running the Admin "Migrate Legacy Accounts to Supabase Auth" action
--   3. Confirming EVERY existing user signs in via Supabase Auth cleanly
--
-- This script aborts safely if ANY active profile still has user_id IS NULL.
-- ============================================================================

DO $$
DECLARE
  unlinked_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO unlinked_count
  FROM public.profiles
  WHERE user_id IS NULL;

  IF unlinked_count > 0 THEN
    RAISE EXCEPTION
      'Aborted cleanup: % profile(s) still have user_id IS NULL. Run legacy auth migration before dropping access_password.',
      unlinked_count;
  END IF;
END $$;

ALTER TABLE public.profiles
  DROP COLUMN IF EXISTS access_password;
