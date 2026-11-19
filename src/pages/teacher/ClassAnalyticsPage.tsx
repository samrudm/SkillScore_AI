import React from 'react';
import { useCourse } from '../../context/CourseContext';
import { AnalyticsCharts } from '../../components/analytics/AnalyticsCharts';
import { BarChart3, Download, Share2 } from 'lucide-react';

export const ClassAnalyticsPage: React.FC = () => {
  const { challenges, attempts, evaluations, course } = useCourse();

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-mono">
      {/* Header */}
      <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_30px_rgba(6,182,212,0.1)] relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1">
              <BarChart3 className="w-4 h-4" />
              <span>ACCREDITATION & TELEMETRIC ANALYTICS // DECK</span>
            </div>
            <h1 className="text-2xl font-black text-slate-100 tracking-tight">
              CLASS PERFORMANCE & OUTCOME ATTAINMENT
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {course.institution} • Course: <strong className="text-cyan-400">{course.course_code}</strong> ({course.course_name}) • Semester {course.semester}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 transition-colors border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
            >
              <Download className="w-4 h-4" />
              <span>EXPORT TELEMETRY (PDF)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Analytics Charts Component */}
      <AnalyticsCharts
        challenges={challenges}
        attempts={attempts}
        evaluations={evaluations}
      />
    </div>
  );
};

