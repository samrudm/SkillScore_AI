import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import { isSemesterMatch } from '../../lib/semesterUtils';
import {
  LayoutDashboard,
  BookOpen,
  Compass,
  Sparkles,
  FolderKanban,
  Users,
  FileCheck2,
  BarChart3,
  User,
  LogOut,
  Target,
  Trophy,
  Award,
  Zap,
  Building2,
  Shield,
  FlaskConical,
  Activity,
  Radio,
  Calendar,
  Database,
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab }) => {
  const { user, role, logout } = useAuth();
  const { activeCourse, setActiveCourse, courses } = useCourse();

  const adminNavItems = [
    { id: 'admin-dashboard', label: 'Admin Dashboard', icon: LayoutDashboard, tag: 'SYS' },
    { id: 'admin-departments', label: 'Departments', icon: Building2, tag: 'DEP' },
    { id: 'admin-staff', label: 'Staff & HOD Provisioning', icon: Shield, tag: 'STF' },
    { id: 'admin-courses', label: 'Curricular Catalog', icon: BookOpen, tag: 'CUR' },
    { id: 'admin-users', label: 'Enrolled Users', icon: Users, tag: 'USR' },
    { id: 'admin-database', label: 'Database & Cloud Sync', icon: Database, tag: 'SQL' },
    { id: 'class-analytics', label: 'Institutional Analytics', icon: BarChart3, tag: 'DAT' },
    { id: 'profile', label: 'Profile', icon: User, tag: 'ID' },
  ];

  const hodNavItems = [
    { id: 'hod-dashboard', label: 'HOD Dashboard', icon: LayoutDashboard, tag: 'HOD' },
    { id: 'hod-courses', label: 'Curriculum & Courses', icon: BookOpen, tag: 'CRS' },
    { id: 'hod-allocations', label: 'Faculty & Sections', icon: Calendar, tag: 'ALC' },
    { id: 'challenge-library', label: 'Faculty Challenges', icon: FolderKanban, tag: 'LIB' },
    { id: 'student-attempts', label: 'Student Attempts', icon: Users, tag: 'ATT' },
    { id: 'evaluation', label: 'Evaluation & Review', icon: FileCheck2, tag: 'EVL' },
    { id: 'class-analytics', label: 'Department Analytics', icon: BarChart3, tag: 'ANL' },
    { id: 'profile', label: 'Profile', icon: User, tag: 'ID' },
  ];

  const teacherNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, tag: 'CMD' },
    { id: 'my-course', label: 'My Course', icon: BookOpen, tag: 'CRS' },
    { id: 'attendance', label: 'Class Attendance', icon: Calendar, tag: 'ATD' },
    { id: 'syllabus-explorer', label: 'Syllabus Explorer', icon: Compass, tag: 'SYL' },
    { id: 'generate-assessments', label: 'Generate Assessments', icon: Sparkles, tag: 'GEN' },
    { id: 'supervised-labs', label: 'Supervised Labs', icon: Shield, tag: 'SUP' },
    { id: 'challenge-library', label: 'Assessment Library', icon: FolderKanban, tag: 'LIB' },
    { id: 'student-attempts', label: 'Student Attempts', icon: Users, tag: 'ATT' },
    { id: 'evaluation', label: 'Evaluation & Review', icon: FileCheck2, tag: 'EVL' },
    { id: 'class-analytics', label: 'Class Analytics', icon: BarChart3, tag: 'ANL' },
    { id: 'profile', label: 'Profile', icon: User, tag: 'ID' },
  ];

  const studentNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, tag: 'DSH' },
    { id: 'faculty-attendance', label: 'Faculty & Attendance', icon: Calendar, tag: 'F&A' },
    { id: 'scenario-learning', label: 'Scenario-Based Learning', icon: Compass, tag: 'SBL' },
    { id: 'supervised-labs', label: 'Supervised Labs', icon: Shield, tag: 'SUP' },
    { id: 'practice', label: 'Practice Mode', icon: Zap, tag: 'PRC' },
    { id: 'assessments', label: 'Assessments', icon: Trophy, tag: 'ASM' },
    { id: 'my-results', label: 'My Results', icon: FileCheck2, tag: 'RES' },
    { id: 'skill-profile', label: 'Skill Profile', icon: Award, tag: 'RAD' },
    { id: 'recommendations', label: 'Recommendations', icon: Sparkles, tag: 'REC' },
    { id: 'profile', label: 'Profile', icon: User, tag: 'ID' },
  ];

  const navItems =
    role === 'admin'
      ? adminNavItems
      : role === 'hod'
      ? hodNavItems
      : role === 'teacher'
      ? teacherNavItems
      : studentNavItems;

  const visibleCourses =
    role === 'student' && user?.semester
      ? courses.filter((c) => isSemesterMatch(c.semester, user.semester))
      : courses;

  return (
    <aside className="w-64 bg-slate-950/90 backdrop-blur-2xl text-slate-300 flex flex-col flex-shrink-0 min-h-[calc(100vh-4rem)] border-r border-cyan-500/15 shadow-[4px_0_30px_rgba(0,0,0,0.7)]">
      {/* Role Banner */}
      <div className="p-3.5 border-b border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center justify-between text-xs font-mono">
          <div className="flex items-center space-x-2">
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  role === 'admin'
                    ? 'bg-amber-400'
                    : role === 'hod'
                    ? 'bg-purple-400'
                    : role === 'teacher'
                    ? 'bg-indigo-400'
                    : 'bg-cyan-400'
                }`}
              ></span>
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  role === 'admin'
                    ? 'bg-amber-400 shadow-[0_0_8px_#f59e0b]'
                    : role === 'hod'
                    ? 'bg-purple-400 shadow-[0_0_8px_#a855f7]'
                    : role === 'teacher'
                    ? 'bg-indigo-400 shadow-[0_0_8px_#818cf8]'
                    : 'bg-cyan-400 shadow-[0_0_8px_#06b6d4]'
                }`}
              ></span>
            </span>
            <span className="text-slate-400 uppercase tracking-widest text-[10px]">PORTAL:</span>
            <span
              className={`font-bold uppercase tracking-wider text-xs ${
                role === 'admin'
                  ? 'text-amber-300'
                  : role === 'hod'
                  ? 'text-purple-300'
                  : role === 'teacher'
                  ? 'text-indigo-300'
                  : 'text-cyan-300'
              }`}
            >
              {role}
            </span>
          </div>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800/80 border border-slate-700 text-slate-400 font-mono">
            V4.2
          </span>
        </div>
      </div>

      {/* Active Course Switcher */}
      <div className="p-3.5 border-b border-slate-800/80 bg-slate-900/20">
        <div className="flex items-center justify-between text-[10px] font-bold font-mono uppercase tracking-wider text-slate-400 mb-2">
          <div className="flex items-center space-x-1.5 text-cyan-400">
            <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
            <span>ACTIVE STREAM</span>
          </div>
          <span className="font-mono text-cyan-300 font-bold px-1.5 py-0.2 rounded bg-cyan-950/80 border border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.3)]">
            {activeCourse.course_code}
          </span>
        </div>
        <select
          value={activeCourse.id}
          onChange={(e) => {
            const selected = visibleCourses.find((c) => c.id === e.target.value);
            if (selected) setActiveCourse(selected);
          }}
          className="w-full bg-slate-900 hover:bg-slate-850 text-cyan-100 text-xs font-mono rounded-xl px-2.5 py-2 border border-cyan-500/30 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/50 cursor-pointer transition-all shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)]"
          title="Switch Active Subject"
        >
          {visibleCourses.map((c) => (
            <option key={c.id} value={c.id} className="bg-slate-950 text-slate-200">
              {c.course_code}: {c.course_name}
            </option>
          ))}
        </select>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            currentTab === item.id ||
            (role === 'admin' && currentTab === 'dashboard' && item.id === 'admin-dashboard') ||
            (role === 'hod' && currentTab === 'dashboard' && item.id === 'hod-dashboard');

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-950/70 via-blue-950/40 to-slate-900/60 text-cyan-200 font-bold border border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                  : 'text-slate-400 hover:text-cyan-200 hover:bg-slate-900/60 border border-transparent'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon
                  className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]' : 'text-slate-400 group-hover:text-cyan-300'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>
              <span
                className={`font-mono text-[9px] px-1.5 py-0.5 rounded ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-slate-900 text-slate-500 group-hover:text-slate-400'
                }`}
              >
                {item.tag}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Footer Institution Brand & Telemetry */}
      <div className="p-3.5 border-t border-slate-800/80 bg-slate-900/30 text-xs">
        <div className="mb-2.5 p-2 rounded-lg bg-slate-900/60 border border-slate-800">
          <div className="font-bold text-[11px] text-slate-200 tracking-wide">P.E.S. COLLEGE OF ENGG.</div>
          <div className="text-[10px] text-cyan-400 font-mono truncate mt-0.5">
            {role === 'admin'
              ? 'ACADEMIC ADMIN MATRIX'
              : role === 'hod'
              ? `HOD // ${(user?.department || 'DEPARTMENT').toUpperCase()}`
              : user?.department || 'COMPUTER SCIENCE & ENGG'}
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-slate-900 hover:bg-rose-950/60 hover:text-rose-300 text-slate-400 rounded-xl transition-all font-mono text-xs border border-slate-800 hover:border-rose-500/40"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>TERMINATE SESSION</span>
        </button>
      </div>
    </aside>
  );
};
