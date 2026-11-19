import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Shield, GraduationCap, Building, BookOpen, Calendar, Save, Check, Award } from 'lucide-react';
import { ALL_SEMESTERS } from '../lib/semesterUtils';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();

  const [fullName, setFullName] = useState<string>(user?.full_name || '');
  const [semester, setSemester] = useState<string>(user?.semester || 'V');
  const [isSaved, setIsSaved] = useState<boolean>(false);

  if (!user) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      full_name: fullName,
      semester: user.role === 'student' ? semester : undefined,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12 font-mono">
      {/* Header */}
      <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_30px_rgba(6,182,212,0.1)] relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500"></div>
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 rounded-2xl shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-100 tracking-tight">
              OPERATOR IDENTITY & CREDENTIAL REGISTRY
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Role-based identity separate from authentication credentials.
            </p>
          </div>
        </div>
      </div>

      {/* Main Profile Form */}
      <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-sm">
        <form onSubmit={handleSave} className="space-y-5 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200 font-semibold focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            <div>
              <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                Institutional Email Address
              </label>
              <input
                type="text"
                disabled
                value={user.email}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                Assigned Role
              </label>
              <div className="flex items-center space-x-2 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-cyan-300 font-bold capitalize">
                {user.role === 'admin' ? (
                  <Building className="w-4 h-4 text-amber-400" />
                ) : user.role === 'hod' ? (
                  <Award className="w-4 h-4 text-purple-400" />
                ) : user.role === 'teacher' ? (
                  <Shield className="w-4 h-4 text-indigo-400" />
                ) : (
                  <GraduationCap className="w-4 h-4 text-cyan-400" />
                )}
                <span>{user.role === 'hod' ? 'Head of Department (HOD)' : user.role}</span>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                Academic Semester
              </label>
              {user.role === 'student' ? (
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg font-semibold text-cyan-200 focus:ring-1 focus:ring-cyan-400"
                >
                  {ALL_SEMESTERS.map((s) => (
                    <option key={s.value} value={s.value} className="bg-slate-950 text-slate-100">
                      {s.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  disabled
                  value={user.role === 'hod' ? 'Department Head / Academic Chair' : 'Faculty Member (SE & Management)'}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                Institution
              </label>
              <input
                type="text"
                disabled
                value={user.institution}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 font-medium"
              />
            </div>

            <div>
              <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                Department
              </label>
              <input
                type="text"
                disabled
                value={user.department}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 font-medium"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-slate-500 text-[11px]">
            <span>
              Operator UID: <span className="font-mono text-cyan-400">{user.id}</span>
            </span>
            <span>
              Registered:{' '}
              {new Date(user.created_at).toLocaleDateString([], {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 font-bold text-xs transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)]"
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4 text-emerald-950 font-bold" />
                  <span>CREDENTIALS COMMITTED!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>COMMIT IDENTITY UPDATES</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

