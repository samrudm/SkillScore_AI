import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { dbService } from '../lib/supabase';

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

  const login = async (email: string, _password?: string): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();
    const profiles = dbService.getProfiles();
    const found = profiles.find((p) => p.email.toLowerCase() === trimmedEmail);

    if (!found) {
      return { success: false, error: 'No account registered with this email address. Please register first.' };
    }

    setUser(found);
    return { success: true };
  };

  const register = async (data: RegisterData): Promise<{ success: boolean; error?: string }> => {
    if (data.password !== data.confirm_password) {
      return { success: false, error: 'Passwords do not match.' };
    }

    const passwordError = validatePassword(data.password);
    if (passwordError) {
      return { success: false, error: passwordError };
    }

    const profiles = dbService.getProfiles();
    const existing = profiles.find((p) => p.email.toLowerCase() === data.email.trim().toLowerCase());
    if (existing) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const allDepts = dbService.getDepartments();
    const matchedDept =
      data.role === 'admin'
        ? undefined
        : allDepts.find(
            (d) =>
              d.name.toLowerCase() === (data.department || '').toLowerCase() ||
              d.code.toLowerCase() === (data.department || '').toLowerCase()
          );

    const newProfile: UserProfile = {
      id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      auth_user_id: `auth-${Date.now()}`,
      full_name: data.full_name.trim(),
      email: data.email.trim().toLowerCase(),
      role: data.role,
      institution: data.institution || 'P.E.S. College of Engineering, Mandya',
      department:
        data.role === 'admin'
          ? 'Academic Administration'
          : matchedDept?.name || data.department || 'Computer Science and Engineering',
      department_id: data.role === 'admin' ? undefined : matchedDept?.id,
      semester: data.role === 'student' ? data.semester || '7' : undefined,
      created_at: new Date().toISOString(),
    };

    dbService.saveProfile(newProfile);
    setUser(newProfile);
    return { success: true };
  };

  const logout = () => {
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
