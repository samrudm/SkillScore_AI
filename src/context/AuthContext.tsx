import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { dbService, isSupabaseConfigured, supabase, hydrateFromSupabase } from '../lib/supabase';

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (updated: Partial<UserProfile>) => void;
}

export interface RegisterData {
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
  role: UserRole;
  department?: string;
  institution?: string;
  semester?: string;
  section?: string;
  usn?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CURRENT_USER_KEY = 'skillscore_auth_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(CURRENT_USER_KEY) || localStorage.getItem('skillscore_current_user');
      if (!saved) return null;
      const parsed: UserProfile = JSON.parse(saved);
      const profiles = dbService.getProfiles();
      const stillExists = profiles.find(
        (p) => p.id === parsed.id || p.email.toLowerCase() === parsed.email.toLowerCase()
      );
      return stillExists || null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      localStorage.setItem('skillscore_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
      localStorage.removeItem('skillscore_current_user');
    }
  }, [user]);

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

    if (!trimmedPassword) {
      return { success: false, error: 'Please enter your access password.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: trimmedPassword,
      });

      if (authError) {
        // Check if this is an HOD-provisioned student logging in for the first time with their issued credentials
        const { data: remoteProfile } = await supabase
          .from('profiles')
          .select('*')
          .eq('email', trimmedEmail)
          .maybeSingle();

        const provisioned = remoteProfile as UserProfile | null;
        if (provisioned && provisioned.credentials_released === false) {
          return {
            success: false,
            error:
              'Pending HOD Finalization: Your department HOD has not been finalized by the Administrator yet. Once finalized, your credentials will be activated.',
          };
        }
        if (provisioned && provisioned.access_password) {
          if (provisioned.access_password !== trimmedPassword) {
            return {
              success: false,
              error: 'Invalid password. Only the system-generated password issued for your account can log in.',
            };
          }

          // Provision Supabase Auth credentials transparently on first provisioned sign-in
          try {
            const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
              email: trimmedEmail,
              password: trimmedPassword,
              options: {
                data: {
                  full_name: provisioned.full_name,
                  role: provisioned.role,
                  department: provisioned.department,
                  semester: provisioned.semester,
                  section: provisioned.section,
                  usn: provisioned.usn,
                  institution: provisioned.institution,
                },
              },
            });

            if (!signUpErr && signUpData.user) {
              const linked: UserProfile = { ...provisioned, auth_user_id: signUpData.user.id };
              dbService.saveProfile(linked);
              setUser(linked);
              hydrateFromSupabase();
              return { success: true };
            }
          } catch {
            // Fall through to verified public.profiles authentication below
          }

          // Fallback: Password & HOD-finalization gate verified directly against public.profiles
          dbService.saveProfile(provisioned);
          setUser(provisioned);
          hydrateFromSupabase();
          return { success: true };
        }

        return { success: false, error: authError.message };
      }

      // Fetch profile from Supabase public.profiles (cross-browser support)
      const { data: remoteProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', trimmedEmail)
        .maybeSingle();

      let matchedProfile = remoteProfile as UserProfile | null;
      if (!matchedProfile) {
        matchedProfile =
          dbService.getProfiles().find((p) => p.email.toLowerCase() === trimmedEmail) || null;
      }

      if (!matchedProfile && authData.user) {
        const meta = authData.user.user_metadata || {};
        matchedProfile = {
          id: `user-${authData.user.id}`,
          auth_user_id: authData.user.id,
          full_name: meta.full_name || trimmedEmail.split('@')[0],
          email: trimmedEmail,
          role: (meta.role as UserRole) || 'student',
          institution: meta.institution || 'P.E.S. College of Engineering, Mandya',
          department: meta.department || 'Computer Science and Engineering',
          semester: meta.semester || '7',
          section: meta.section || 'A',
          usn: meta.usn,
          created_at: new Date().toISOString(),
        };
      }

      if (!matchedProfile) {
        return { success: false, error: 'Profile record not found in Supabase database.' };
      }

      if (matchedProfile.credentials_released === false) {
        await supabase.auth.signOut().catch(() => {});
        return {
          success: false,
          error:
            'Pending HOD Finalization: Your department HOD has not been finalized by the Administrator yet. Once finalized, your credentials will be activated.',
        };
      }

      dbService.saveProfile(matchedProfile);
      setUser(matchedProfile);
      hydrateFromSupabase();
      return { success: true };
    }

    const profiles = dbService.getProfiles();
    const found = profiles.find((p) => p.email.toLowerCase() === trimmedEmail);

    if (!found) {
      const matchedPersonal = profiles.find(
        (p) => p.personal_email && p.personal_email.toLowerCase() === trimmedEmail
      );
      if (matchedPersonal) {
        return {
          success: false,
          error: `Please sign in with your system-generated Login Email ID (${matchedPersonal.email}), not your personal email.`,
        };
      }
      return {
        success: false,
        error: 'No account found with this Email ID. Please register or obtain your HOD-issued credentials.',
      };
    }

    if (found.access_password && found.access_password !== trimmedPassword) {
      return {
        success: false,
        error: 'Incorrect password. Please enter the exact generated access credentials.',
      };
    }

    if (found.credentials_released === false) {
      return {
        success: false,
        error:
          'Pending HOD Finalization: Your department HOD has not been finalized by the Administrator yet. Once finalized, your teacher credentials will become active.',
      };
    }

    setUser(found);
    return { success: true };
  };

  const register = async (data: RegisterData): Promise<{ success: boolean; error?: string }> => {
    if (data.role !== 'admin') {
      return {
        success: false,
        error:
          'Self-registration is restricted to Administrators. Faculty & HOD accounts are issued by Admin, and Student accounts are issued by your Department HOD.',
      };
    }

    if (data.password !== data.confirm_password) {
      return { success: false, error: 'Passwords do not match.' };
    }

    const passwordError = validatePassword(data.password);
    if (passwordError) {
      return { success: false, error: passwordError };
    }

    const trimmedEmail = data.email.trim().toLowerCase();
    const resolvedDeptName = 'Academic Administration';
    const resolvedInstitution = data.institution || 'P.E.S. College of Engineering, Mandya';

    let authUserId = `auth-${Date.now()}`;

    if (isSupabaseConfigured && supabase) {
      const { data: existingRemote } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', trimmedEmail)
        .maybeSingle();
      if (existingRemote) {
        return { success: false, error: 'An account with this email already exists.' };
      }

      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: data.password,
        options: {
          data: {
            full_name: data.full_name.trim(),
            role: 'admin',
            department: resolvedDeptName,
            institution: resolvedInstitution,
          },
        },
      });

      if (signUpError) {
        return { success: false, error: signUpError.message };
      }
      if (authData.user?.id) {
        authUserId = authData.user.id;
      }
    } else {
      const profiles = dbService.getProfiles();
      const existing = profiles.find((p) => p.email.toLowerCase() === trimmedEmail);
      if (existing) {
        return { success: false, error: 'An account with this email already exists.' };
      }
    }

    const newProfile: UserProfile = {
      id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      auth_user_id: authUserId,
      full_name: data.full_name.trim(),
      email: trimmedEmail,
      role: 'admin',
      institution: resolvedInstitution,
      department: resolvedDeptName,
      access_password: data.password,
      created_at: new Date().toISOString(),
    };

    dbService.saveProfile(newProfile);
    setUser(newProfile);
    return { success: true };
  };

  const logout = () => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.signOut().catch(() => {});
    }
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem('skillscore_current_user');
  };

  const updateProfile = (updated: Partial<UserProfile>) => {
    if (!user) return;
    const modified = { ...user, ...updated };
    setUser(modified);
    dbService.saveProfile(modified);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateProfile,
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
