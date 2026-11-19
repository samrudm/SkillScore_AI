import React from 'react';
import { useCourse } from '../../context/CourseContext';
import { BookOpen, GraduationCap, Award, CheckCircle2, FileText, Layers } from 'lucide-react';

export const CourseOverviewPage: React.FC = () => {
  const { course, outcomes, units } = useCourse();

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-mono">
      {/* Course Hero */}
      <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_30px_rgba(6,182,212,0.1)] relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1">
              <BookOpen className="w-4 h-4" />
              <span>CURRICULUM SPECIFICATION MATRIX</span>
            </div>
            <h1 className="text-2xl font-black text-slate-100 tracking-tight">
              {course.course_code}: {course.course_name}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {course.institution} • Department of <span className="text-cyan-400">{course.department}</span>
            </p>
          </div>

          <div className="flex items-center space-x-3 text-xs font-mono font-bold">
            <span className="px-3 py-1.5 rounded-xl bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
              Semester: {course.semester}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-purple-950/80 text-purple-300 border border-purple-500/40 shadow-[0_0_10px_rgba(168,85,247,0.2)]">
              Credits: {course.credits}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-slate-900 text-slate-300 border border-slate-700">
              Hours: {course.teaching_hours}
            </span>
          </div>
        </div>

        {/* Examination Scheme */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-800 text-xs">
          <div>
            <span className="text-slate-500 font-semibold block">Continuous Internal Eval (CIE):</span>
            <span className="text-base font-bold text-cyan-400 font-mono">{course.cie_marks} Marks</span>
          </div>
          <div>
            <span className="text-slate-500 font-semibold block">Semester End Exam (SEE):</span>
            <span className="text-base font-bold text-purple-400 font-mono">{course.see_marks} Marks</span>
          </div>
          <div>
            <span className="text-slate-500 font-semibold block">Total Syllabic Units:</span>
            <span className="text-base font-bold text-slate-200 font-mono">{units.length} Units (40 Total Hours)</span>
          </div>
          <div>
            <span className="text-slate-500 font-semibold block">Course Outcomes:</span>
            <span className="text-base font-bold text-emerald-400 font-mono">{outcomes.length} Learning Outcomes</span>
          </div>
        </div>
      </div>

      {/* Course Learning Outcomes (CO1 to CO5) */}
      <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_20px_rgba(6,182,212,0.08)] space-y-4">
        <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
          <Award className="w-5 h-5 text-cyan-400" />
          <span>COURSE LEARNING OUTCOMES & BLOOM'S TAXONOMY TELEMETRY</span>
        </h3>

        <div className="space-y-3">
          {outcomes.map((co) => (
            <div
              key={co.id}
              className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-cyan-500/40 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-start space-x-3">
                <span className="px-2.5 py-1 rounded-lg bg-cyan-500 text-slate-950 font-bold font-mono text-xs flex-shrink-0 shadow-[0_0_10px_rgba(6,182,212,0.4)]">
                  {co.co_code}
                </span>
                <div>
                  <p className="font-semibold text-slate-200 leading-snug">{co.description}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2 flex-shrink-0">
                <span className="px-2.5 py-1 rounded-full bg-cyan-950/80 text-cyan-300 font-bold border border-cyan-500/40">
                  Bloom: {co.bloom_level}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-900 text-slate-300 font-bold font-mono border border-slate-700">
                  {co.level_indicator}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Textbooks & Reference Literature */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_20px_rgba(6,182,212,0.08)] space-y-3">
          <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <span>Prescribed Textbooks</span>
          </h4>
          <ul className="space-y-2 text-xs text-slate-300">
            {course.textbooks.map((tb, i) => (
              <li key={i} className="p-3 bg-slate-950/70 rounded-xl border border-slate-800 flex items-start space-x-2">
                <span className="font-bold text-cyan-400">[{i + 1}]</span>
                <span className="font-medium text-slate-300">{tb}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="cyber-glass rounded-2xl border border-purple-500/20 p-6 shadow-[0_0_20px_rgba(168,85,247,0.08)] space-y-3">
          <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
            <Layers className="w-4 h-4 text-purple-400" />
            <span>Reference Literature</span>
          </h4>
          <ul className="space-y-2 text-xs text-slate-300">
            {course.reference_books.map((rb, i) => (
              <li key={i} className="p-2.5 bg-slate-950/70 rounded-xl border border-slate-800 flex items-start space-x-2">
                <span className="font-bold text-purple-400">•</span>
                <span className="text-slate-300">{rb}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

