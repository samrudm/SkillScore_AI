import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import {
  Sparkles,
  LogOut,
  User,
  GraduationCap,
  Shield,
  BookOpen,
  Activity,
  Cpu,
  Award,
} from 'lucide-react';
import { isSemesterMatch } from '../../lib/semesterUtils';
import { isSupabaseConfigured } from '../../lib/supabase';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = () => {
  const { user, role, logout } = useAuth();
  const { activeCourse, setActiveCourse, courses } = useCourse();

  return (
    <header className="bg-slate-950/85 backdrop-blur-2xl border-b border-cyan-500/20 sticky top-0 z-30 shadow-[0_4px_30px_rgba(0,0,0,0.6)]">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand & Course Context */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(6,182,212,0.5)] border border-cyan-300/40">
                <Cpu className="w-5 h-5 text-cyan-100 animate-pulse" />
              </div>
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-400 shadow-[0_0_8px_#06b6d4]"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-base font-black tracking-tight text-white font-sans">
                  SkillScore<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400">AI</span>
                </span>
                <span className="font-mono text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-cyan-950/70 text-cyan-300 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                  QUANTUM V4.2
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono hidden sm:flex items-center space-x-1.5 mt-0.5">
                <span className="text-cyan-400 font-bold">SYS:ONLINE</span>
                <span>•</span>
                <span className={isSupabaseConfigured ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                  {isSupabaseConfigured ? 'DB:SUPABASE' : 'DB:LOCAL'}
                </span>
                <span>•</span>
                <span className="text-slate-400 truncate">PESCE Mandya Telemetry Core</span>
              </p>
            </div>
          </div>

          {/* Active Course & Department Switcher */}
          <div className="hidden md:flex items-center space-x-2 pl-4 border-l border-slate-800 text-xs">
            <div className="flex items-center space-x-2 bg-slate-900/80 border border-cyan-500/30 hover:border-cyan-400 rounded-xl px-3 py-1.5 transition-all shadow-[0_0_15px_rgba(6,182,212,0.1)]">
              <BookOpen className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
              <select
                value={activeCourse.id}
                onChange={(e) => {
                  const selected = courses.find((c) => c.id === e.target.value);
                  if (selected) setActiveCourse(selected);
                }}
                className="bg-transparent font-bold font-mono text-cyan-100 text-xs focus:outline-none cursor-pointer pr-1"
                title="Active Course & Syllabus Context"
              >
                {(user?.role === 'student' && user?.semester
                  ? courses.filter((c) => isSemesterMatch(c.semester, user.semester))
                  : courses
                ).map((c) => (
                  <option key={c.id} value={c.id} className="bg-slate-900 text-slate-100">
                    {c.course_code}: {c.course_name} ({c.department.split(' ')[0]} • Sem {c.semester})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Right: User Profile & Session Controls */}
        <div className="flex items-center space-x-3">
          {user && (
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2.5 bg-slate-900/60 border border-slate-800 px-2.5 py-1 rounded-xl">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono font-bold ${
                    role === 'admin'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-[0_0_8px_rgba(245,158,11,0.4)]'
                      : role === 'hod'
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/50 shadow-[0_0_8px_rgba(168,85,247,0.4)]'
                      : role === 'teacher'
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/50 shadow-[0_0_8px_rgba(99,102,241,0.4)]'
                      : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-[0_0_8px_rgba(6,182,212,0.4)]'
                  }`}
                >
                  {user.full_name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-bold text-slate-100 leading-tight">
                    {user.full_name}
                  </div>
                  <span className="text-[10px] text-cyan-400 font-mono capitalize">
                    {user.role === 'admin'
                      ? 'SYS_ADMIN // PESCE'
                      : user.role === 'hod'
                      ? `HOD // ${user.department}`
                      : `${user.role} // ${user.department}`}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={logout}
                title="Logout"
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl border border-transparent hover:border-rose-500/30 transition-all shadow-sm"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
