import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import { dbService } from '../../lib/supabase';
import {
  Building2,
  BookOpen,
  Users,
  GraduationCap,
  Shield,
  Plus,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Layers,
  Award,
  Database,
} from 'lucide-react';

interface AdminDashboardPageProps {
  onNavigateTab: (tab: string) => void;
  onOpenAddDeptModal: () => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onNavigateTab,
  onOpenAddDeptModal,
}) => {
  const { user } = useAuth();
  const { departments, courses, attempts, challenges } = useCourse();

  const allProfiles = dbService.getProfiles();
  const facultyCount = allProfiles.filter((p) => p.role === 'teacher').length;
  const studentCount = allProfiles.filter((p) => p.role === 'student').length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header Banner - Futuristic Institutional Matrix */}
      <div className="relative rounded-3xl p-6 sm:p-8 overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/40 border border-amber-500/30 shadow-[0_0_40px_rgba(245,158,11,0.15)]">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-widest text-amber-400 mb-2">
              <Shield className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>INSTITUTIONAL CORE // ADMIN CONTROL MATRIX</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Administrator Control Terminal
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              P.E.S. College of Engineering, Mandya. High-level configuration hub for academic departments, curricula, practical simulation parameters, and institutional competency telemetry.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('admin-staff')}
              className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.4)]"
            >
              <Shield className="w-4 h-4" />
              <span>STAFF &amp; HOD PROVISIONING</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddDeptModal}
              className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-mono font-bold transition-all border border-amber-500/40"
            >
              <Plus className="w-4 h-4" />
              <span>ADD DEPARTMENT</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('admin-database')}
              className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/70 text-emerald-300 text-xs font-mono font-bold transition-all border border-emerald-500/40"
            >
              <Database className="w-4 h-4 text-emerald-400" />
              <span>DATABASE SYNC</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('admin-departments')}
              className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-mono font-bold transition-all border border-slate-700 hover:border-amber-500/40"
            >
              <Building2 className="w-4 h-4 text-amber-400" />
              <span>VIEW DEPARTMENTS</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-amber-500/40 shadow-lg backdrop-blur-xl transition-all relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500/40 group-hover:via-amber-400 to-transparent"></div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">
              Departments
            </span>
            <Building2 className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">
            {departments.length}
          </div>
          <span className="text-[11px] text-slate-500 font-mono">Active branches</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-indigo-500/40 shadow-lg backdrop-blur-xl transition-all relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500/40 group-hover:via-indigo-400 to-transparent"></div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">
              Subjects / Courses
            </span>
            <BookOpen className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {courses.length}
          </div>
          <span className="text-[11px] text-slate-500 font-mono">Curricula configured</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-purple-500/40 shadow-lg backdrop-blur-xl transition-all relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500/40 group-hover:via-purple-400 to-transparent"></div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">
              Faculty Members
            </span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {facultyCount}
          </div>
          <span className="text-[11px] text-slate-500 font-mono">Subject coordinators</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-cyan-500/40 shadow-lg backdrop-blur-xl transition-all relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/40 group-hover:via-cyan-400 to-transparent"></div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">
              Enrolled Students
            </span>
            <GraduationCap className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-cyan-400 font-mono glow-text-cyan">
            {studentCount}
          </div>
          <span className="text-[11px] text-slate-500 font-mono">Active candidates</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-emerald-500/40 shadow-lg backdrop-blur-xl transition-all relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/40 group-hover:via-emerald-400 to-transparent"></div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">
              Total Attempts
            </span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono glow-text-emerald">
            {attempts.length}
          </div>
          <span className="text-[11px] text-slate-500 font-mono">Evaluated practicals</span>
        </div>
      </div>

      {/* Departments Grid Overview */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 shadow-lg p-6 space-y-4 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-500/30 to-transparent"></div>
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-amber-400" />
              <span>Configured Academic Departments ({departments.length})</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Select or manage engineering departments and their respective subjects.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('admin-departments')}
            className="text-xs font-mono font-bold text-amber-400 hover:text-amber-300 flex items-center space-x-1"
          >
            <span>MANAGE DEPARTMENTS</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {departments.map((dept) => {
            const deptCourses = courses.filter(
              (c) => c.department_id === dept.id || c.department.toLowerCase().includes(dept.code.toLowerCase())
            );
            return (
              <div
                key={dept.id}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/90 hover:border-amber-500/40 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-500/40 font-mono font-bold text-xs">
                      {dept.code}
                    </span>
                    <span className="text-xs text-slate-400 font-mono font-semibold">
                      {deptCourses.length} {deptCourses.length === 1 ? 'Subject' : 'Subjects'}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors mb-1">{dept.name}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mb-2 leading-relaxed">
                    {dept.description || 'Undergraduate engineering program.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span>HOD: <strong className="text-slate-200">{dept.hod_name || 'Designated Chair'}</strong></span>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('admin-courses')}
                    className="text-cyan-400 font-bold hover:underline"
                  >
                    VIEW SUBJECTS →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Courses / Subjects Catalog Overview */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 shadow-lg p-6 space-y-4 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent"></div>
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-cyan-400" />
              <span>Institutional Curricula Across Departments ({courses.length})</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Active engineering subjects configured and maintained by respective Department HODs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('admin-courses')}
            className="text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300 flex items-center space-x-1"
          >
            <span>VIEW CURRICULAR CATALOG</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/70 text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Course Code</th>
                <th className="px-4 py-3">Course / Subject Name</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Semester</th>
                <th className="px-4 py-3">Credits</th>
                <th className="px-4 py-3">Scheme</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {courses.map((course) => (
                <tr key={course.id} className="hover:bg-slate-850/60 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-cyan-400">
                    {course.course_code}
                  </td>
                  <td className="px-4 py-3 font-semibold text-white">
                    {course.course_name}
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {course.department}
                  </td>
                  <td className="px-4 py-3 font-bold font-mono text-slate-300">
                    Sem {course.semester}
                  </td>
                  <td className="px-4 py-3 text-slate-400 font-mono">
                    {course.credits} Credits ({course.teaching_hours} Hrs)
                  </td>
                  <td className="px-4 py-3 text-slate-500 font-mono text-[11px]">
                    CIE: {course.cie_marks} | SEE: {course.see_marks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

