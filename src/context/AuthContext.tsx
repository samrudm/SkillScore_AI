import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { Session } from '@supabase/supabase-js';
import { UserProfile, UserRole } from '../types';
import {
  dbService,
  supabase,
  isSupabaseConfigured,
  getSupabaseConfigDiagnostics,
  hydrateFromSupabase,
  sanitizeProfile,
  clearSessionProfileCache,
} from '../lib/supabase';

export interface RegisterData {
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
  role: UserRole;
  institution: string;
  department?: string;
  semester?: string;
  section?: string;
  usn?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  session: Session | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  isPasswordRecovery: boolean;
  clearPasswordRecovery: () => void;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (updated: Partial<UserProfile>) => Promise<{ success: boolean; error?: string }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function fetchVerifiedProfile(authUid: string): Promise<{ profile?: UserProfile; error?: string }> {
  if (!supabase) {
    return { error: 'Supabase Auth client is not configured.' };
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', authUid)
    .maybeSingle();

  if (error) {
    return { error: `Failed to verify user profile: ${error.message}` };
  }

  if (!data) {
    return {
      error:
        'Authenticated in Supabase, but no active SkillScore profile is linked to this account. Please contact your Administrator or Department HOD.',
    };
  }

  const clean = sanitizeProfile(data);

  if (clean.is_active === false) {
    return { error: 'This account has been deactivated by your Administrator.' };
  }

  if (clean.credentials_released === false) {
    return {
      error:
        'Pending HOD Finalization: Your department HOD has not been finalized by the Administrator yet. Once finalized, your credentials will be activated.',
    };
  }

  return { profile: clean };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);
  const mountedRef = useRef<boolean>(true);
  const authOperationInProgressRef = useRef<boolean>(false);

  const clearSessionState = useCallback(() => {
    clearSessionProfileCache();
    if (mountedRef.current) {
      setSession(null);
      setUser(null);
    }
  }, []);

  const syncSessionToProfile = useCallback(
    async (nextSession: Session | null) => {
      if (!nextSession?.user || !supabase) {
        clearSessionState();
        if (mountedRef.current) setAuthLoading(false);
        return;
      }

      const { profile, error } = await fetchVerifiedProfile(nextSession.user.id);
      if (!profile || error) {
        // Never leave an unverified or profile-less Auth session active
        await supabase.auth.signOut().catch(() => {});
        clearSessionState();
        if (mountedRef.current) setAuthLoading(false);
        return;
      }

      if (mountedRef.current) {
        setSession(nextSession);
        setUser(profile);
        dbService.saveProfile(profile);
        setAuthLoading(false);
      }

      hydrateFromSupabase().catch(() => {});
    },
    [clearSessionState]
  );

  useEffect(() => {
    mountedRef.current = true;
    // Purge any legacy client-side auth storage keys
    try {
      localStorage.removeItem('skillscore_current_user');
      localStorage.removeItem('skillscore_auth_user');
    } catch {
      // Ignore storage access errors
    }

    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return () => {
        mountedRef.current = false;
      };
    }

    let initialResolved = false;

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        initialResolved = true;
        await syncSessionToProfile(data.session);
      })
      .catch(() => {
        if (mountedRef.current) {
          clearSessionState();
          setAuthLoading(false);
        }
      });

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY') {
        if (mountedRef.current) {
          setSession(nextSession);
          setIsPasswordRecovery(true);
          setAuthLoading(false);
        }
        return;
      }

      if (event === 'SIGNED_OUT') {
        clearSessionState();
        if (mountedRef.current) {
          setIsPasswordRecovery(false);
          setAuthLoading(false);
        }
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        if (authOperationInProgressRef.current) {
          return;
        }
        if (initialResolved || nextSession) {
          await syncSessionToProfile(nextSession);
        }
      }
    });

    return () => {
      mountedRef.current = false;
      authListener.subscription.unsubscribe();
    };
  }, [clearSessionState, syncSessionToProfile]);

  const validatePassword = (password: string): string | null => {
    if (password.length < 8) return 'Password must be at least 8 characters long.';
    if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter.';
    if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter.';
    if (!/[0-9]/.test(password)) return 'Password must contain at least one number.';
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password))
      return 'Password must contain at least one special character.';
    return null;
  };

  const login = async (email: string, password?: string): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = (password || '').trim();

    if (!trimmedEmail || !trimmedPassword) {
      return { success: false, error: 'Please enter both your email address and password.' };
    }

    if (!isSupabaseConfigured || !supabase) {
      const diag = getSupabaseConfigDiagnostics();
      return {
        success: false,
        error: `Supabase Authentication is not configured (${diag || 'missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY'}). After saving them in Render Environment, click Manual Deploy -> Clear build cache & deploy.`,
      };
    }

    authOperationInProgressRef.current = true;
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: trimmedPassword,
      });

      if (authError || !authData?.user) {
        const msg = (authError?.message || '').toLowerCase();
        if (msg.includes('invalid login credentials')) {
          return {
            success: false,
            error:
              'Invalid login credentials. If this account existed before the Supabase Auth migration, create/migrate it into Supabase Authentication first (Admin: Authentication → Users → Add User with Auto Confirm; Staff/Students: run Admin Legacy Migration).',
          };
        }
        if (msg.includes('email not confirmed')) {
          return {
            success: false,
            error:
              'Email not confirmed in Supabase Auth. Confirm this user in Supabase Dashboard → Authentication → Users, or disable "Confirm email" under Authentication → Providers → Email.',
          };
        }
        return {
          success: false,
          error: authError?.message || 'Invalid email or password.',
        };
      }

      const { profile, error: profError } = await fetchVerifiedProfile(authData.user.id);
      if (!profile || profError) {
        await supabase.auth.signOut().catch(() => {});
        clearSessionState();
        return {
          success: false,
          error: profError || 'No linked SkillScore profile was found for this account.',
        };
      }

      setSession(authData.session);
      setUser(profile);
      dbService.saveProfile(profile);
      await hydrateFromSupabase();
      return { success: true };
    } finally {
      authOperationInProgressRef.current = false;
    }
  };

  const register = async (data: RegisterData): Promise<{ success: boolean; error?: string }> => {
    if (data.role !== 'admin') {
      return {
        success: false,
        error:
          'Self-registration is restricted to initial Institutional Administrator setup. Faculty & HOD accounts are issued by Admin, and Student accounts are issued by your Department HOD.',
      };
    }

    if (data.password !== data.confirm_password) {
      return { success: false, error: 'Passwords do not match.' };
    }

    const passwordError = validatePassword(data.password);
    if (passwordError) {
      return { success: false, error: passwordError };
    }

    if (!isSupabaseConfigured || !supabase) {
      const diag = getSupabaseConfigDiagnostics();
      return {
        success: false,
        error: `Supabase Authentication is not configured (${diag || 'missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY'}). After saving them in Render Environment, click Manual Deploy -> Clear build cache & deploy.`,
      };
    }

    const trimmedEmail = data.email.trim().toLowerCase();
    const resolvedInstitution = data.institution || 'P.E.S. College of Engineering, Mandya';

    authOperationInProgressRef.current = true;
    try {
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: data.password,
        options: {
          emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
          data: {
            full_name: data.full_name.trim(),
            role: 'admin',
            institution: resolvedInstitution,
          },
        },
      });

      if (signUpError) {
        const msg = (signUpError.message || '').toLowerCase();
        if (msg.includes('rate limit') || msg.includes('over_email_send_rate_limit')) {
          return {
            success: false,
            error:
              'Supabase confirmation email rate limit exceeded (free tier limits confirmation emails per hour). Fix: open Supabase Dashboard → Authentication → Providers → Email and turn OFF "Confirm email", OR add your first Admin directly in Authentication → Users → Add User with "Auto Confirm User" checked.',
          };
        }
        return { success: false, error: signUpError.message };
      }

      if (!authData.session) {
        return {
          success: false,
          error:
            'Account created in Supabase Auth, awaiting email confirmation. Disable "Confirm email" in Authentication → Providers → Email or confirm the user in Dashboard → Authentication → Users.',
        };
      }

      // Secure bootstrap RPC: succeeds ONLY if zero linked admin profiles exist in public.profiles
      const { data: rpcProfile, error: rpcError } = await supabase.rpc('bootstrap_first_admin', {
        p_full_name: data.full_name.trim(),
        p_institution: resolvedInstitution,
      });

      if (rpcError || !rpcProfile) {
        await supabase.auth.signOut().catch(() => {});
        clearSessionState();
        return {
          success: false,
          error:
            rpcError?.message ||
            'Administrator bootstrap failed. An institutional administrator may already exist.',
        };
      }

      const clean = sanitizeProfile(rpcProfile);
      setSession(authData.session);
      setUser(clean);
      dbService.saveProfile(clean);
      await hydrateFromSupabase();
      return { success: true };
    } finally {
      authOperationInProgressRef.current = false;
    }
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setIsPasswordRecovery(false);
    clearSessionState();
  };

  const updateProfile = async (
    updated: Partial<UserProfile>
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user || !supabase || !session?.user) {
      return { success: false, error: 'Authenticated Supabase session required.' };
    }

    // Explicitly strip privileged identity & role fields before sending update
    const safeUpdate: Record<string, any> = {};
    const editableFields: Array<keyof UserProfile> = [
      'full_name',
      'department',
      'department_id',
      'semester',
      'section',
      'usn',
      'phone',
      'personal_email',
      'designation',
      'qualification',
      'experience_years',
      'office_location',
      'bio',
      'specialization',
      'resume_filename',
      'resume_url',
      'resume_summary',
      'research_papers',
      'academic_links',
    ];

    editableFields.forEach((key) => {
      if (key in updated && updated[key] !== undefined) {
        safeUpdate[key] = updated[key];
      }
    });

    const { data, error } = await supabase
      .from('profiles')
      .update(safeUpdate)
      .eq('user_id', session.user.id)
      .select('*')
      .single();

    if (error || !data) {
      return { success: false, error: error?.message || 'Failed to update profile.' };
    }

    const clean = sanitizeProfile(data);
    setUser(clean);
    dbService.saveProfile(clean);
    return { success: true };
  };

  const refreshProfile = async () => {
    if (!session?.user) return;
    await syncSessionToProfile(session);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        role: user?.role || null,
        isAuthenticated: Boolean(session && user),
        authLoading,
        isPasswordRecovery,
        clearPasswordRecovery: () => setIsPasswordRecovery(false),
        login,
        register,
        logout,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
