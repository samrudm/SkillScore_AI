import React, { useState } from 'react';
import { useAuth, RegisterData } from '../context/AuthContext';
import { useCourse } from '../context/CourseContext';
import { UserRole } from '../types';
import { Sparkles, Shield, GraduationCap, Lock, Mail, User, AlertCircle, ArrowRight, Building2, Award } from 'lucide-react';
import { ALL_SEMESTERS } from '../lib/semesterUtils';

interface RegisterPageProps {
  onNavigateLogin: () => void;
  onNavigateLanding: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onNavigateLogin,
  onNavigateLanding,
}) => {
  const { register } = useAuth();
  const { departments } = useCourse();

  const [formData, setFormData] = useState<RegisterData>({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
    role: 'student',
    institution: 'P.E.S. College of Engineering, Mandya',
    department: 'Computer Science and Engineering',
    semester: '7',
  });

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const result = await register(formData);
    setIsLoading(false);

    if (!result.success) {
      setError(result.error || 'Registration failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col justify-center py-10 sm:px-6 lg:px-8 font-mono relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(6,182,212,0.18),rgba(255,255,255,0))]"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10">
        <button
          type="button"
          onClick={onNavigateLanding}
          className="inline-flex items-center space-x-2 text-xs font-bold text-slate-400 hover:text-cyan-400 mb-4 transition-colors"
        >
          <span>← RETURN TO TELEMETRY OVERVIEW</span>
        </button>

        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-slate-950 mx-auto shadow-[0_0_20px_rgba(6,182,212,0.4)] mb-2">
          <Sparkles className="w-7 h-7 font-bold" />
        </div>
        <h2 className="text-2xl font-black text-slate-100 tracking-tight">
          PROVISION SKILLSCORE.AI ACCOUNT
        </h2>
        <p className="mt-1 text-xs text-cyan-400/80">
          Curriculum-Grounded Practical Simulation Platform
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg relative z-10">
        <div className="cyber-glass py-8 px-6 shadow-[0_0_40px_rgba(6,182,212,0.15)] rounded-3xl border border-cyan-500/30 sm:px-10 space-y-5 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-cyan-500 via-indigo-500 to-amber-500"></div>

          {error && (
            <div className="p-3 bg-rose-950/60 border border-rose-500/40 rounded-xl text-xs text-rose-300 flex items-center space-x-2 font-mono">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4 text-xs font-mono" onSubmit={handleSubmit}>
            {/* Role Selector */}
            <div>
              <label className="font-bold uppercase tracking-wider text-slate-300 block mb-1">
                Select Your Role
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'student' })}
                  className={`p-2.5 rounded-xl border flex flex-col items-center justify-center space-y-1 transition-all ${
                    formData.role === 'student'
                      ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300 font-bold shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span className="text-[11px]">Student</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'teacher' })}
                  className={`p-2.5 rounded-xl border flex flex-col items-center justify-center space-y-1 transition-all ${
                    formData.role === 'teacher'
                      ? 'bg-indigo-950/80 border-indigo-400 text-indigo-300 font-bold shadow-[0_0_10px_rgba(99,102,241,0.3)]'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  <span className="text-[11px]">Faculty</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'hod' })}
                  className={`p-2.5 rounded-xl border flex flex-col items-center justify-center space-y-1 transition-all ${
                    formData.role === 'hod'
                      ? 'bg-purple-950/80 border-purple-400 text-purple-300 font-bold shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Award className="w-4 h-4" />
                  <span className="text-[11px]">HOD</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'admin' })}
                  className={`p-2.5 rounded-xl border flex flex-col items-center justify-center space-y-1 transition-all ${
                    formData.role === 'admin'
                      ? 'bg-amber-950/80 border-amber-400 text-amber-300 font-bold shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span className="text-[11px]">Administrator</span>
                </button>
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="font-bold uppercase tracking-wider text-slate-300 block mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="e.g. Soundarya R V, Ragavendra Babu T M, or Anitha"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200 placeholder:text-slate-600 focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            {/* Email */}
            <div>
              <label className="font-bold uppercase tracking-wider text-slate-300 block mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="name@pesce.ac.in"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200 placeholder:text-slate-600 focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            {/* Institution & Department */}
            <div className={`grid grid-cols-1 ${formData.role === 'admin' ? '' : 'md:grid-cols-2'} gap-3`}>
              <div>
                <label className="font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Institution
                </label>
                <input
                  type="text"
                  disabled
                  value={formData.institution}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400"
                />
              </div>

              {formData.role !== 'admin' && (
                <div>
                  <label className="font-bold uppercase tracking-wider text-slate-300 block mb-1">
                    Academic Department
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200 font-semibold focus:ring-1 focus:ring-cyan-400"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name} className="bg-slate-950 text-slate-100">
                        {d.code} — {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Semester (if student) */}
            {formData.role === 'student' && (
              <div>
                <label className="font-bold uppercase tracking-wider text-slate-300 block mb-1">
                  Current Semester
                </label>
                <select
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg font-semibold text-cyan-200 focus:ring-1 focus:ring-cyan-400"
                >
                  {ALL_SEMESTERS.map((s) => (
                    <option key={s.value} value={s.value} className="bg-slate-950 text-slate-100">
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Password */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="font-bold uppercase tracking-wider text-slate-300 block mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Min 8 chars, A-Z, 0-9, @"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200 placeholder:text-slate-600 focus:ring-1 focus:ring-cyan-400"
                />
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-slate-300 block mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={formData.confirm_password}
                  onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                  placeholder="Repeat password"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200 placeholder:text-slate-600 focus:ring-1 focus:ring-cyan-400"
                />
              </div>
            </div>

            <div className="text-[11px] text-slate-500 leading-tight">
              Password must have at least 8 characters, 1 uppercase, 1 lowercase, 1 number, and 1 special symbol.
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)] disabled:opacity-50 mt-2"
            >
              <span>{isLoading ? 'PROVISIONING ACCOUNT...' : 'PROVISION ACCOUNT & ENTER'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center text-xs text-slate-400 pt-2 border-t border-slate-800 font-mono">
            Already registered?{' '}
            <button
              type="button"
              onClick={onNavigateLogin}
              className="font-bold text-cyan-400 hover:text-cyan-300"
            >
              Access console
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

