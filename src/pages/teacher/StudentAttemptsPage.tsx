import React, { useState } from 'react';
import { useCourse } from '../../context/CourseContext';
import { dbService } from '../../lib/supabase';
import { Users, Search, Filter, Eye, Award, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';

interface StudentAttemptsPageProps {
  onSelectAttempt: (attemptId: string) => void;
}

export const StudentAttemptsPage: React.FC<StudentAttemptsPageProps> = ({ onSelectAttempt }) => {
  const { attempts, challenges } = useCourse();

  const [search, setSearch] = useState<string>('');
  const [modeFilter, setModeFilter] = useState<'all' | 'practice' | 'assessment'>('all');

  const filteredAttempts = attempts.filter((att) => {
    const studentMatch =
      (att.student_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (att.student_email || '').toLowerCase().includes(search.toLowerCase());
    const modeMatch = modeFilter === 'all' || att.mode === modeFilter;
    return (search === '' || studentMatch) && modeMatch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header - Futuristic Attempt Registry */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-lg backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 mb-1">
              <Users className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>STUDENT PERFORMANCE & PROCESS TELEMETRY</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Student Attempts & Process Evidence Logs
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Review completed submissions, analyze timestamped decision timelines, and finalize faculty evaluations.
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs font-mono">
            <span className="text-slate-400 font-semibold">MODE:</span>
            <button
              type="button"
              onClick={() => setModeFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                modeFilter === 'all'
                  ? 'bg-cyan-500 text-slate-950 font-black shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              ALL ({attempts.length})
            </button>
            <button
              type="button"
              onClick={() => setModeFilter('assessment')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                modeFilter === 'assessment'
                  ? 'bg-rose-600 text-white shadow-[0_0_12px_rgba(244,63,94,0.4)]'
                  : 'bg-slate-800/80 text-rose-300 hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              ASSESSMENT
            </button>
            <button
              type="button"
              onClick={() => setModeFilter('practice')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                modeFilter === 'practice'
                  ? 'bg-emerald-600 text-white shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                  : 'bg-slate-800/80 text-emerald-300 hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              PRACTICE
            </button>
          </div>
        </div>
      </div>

      {/* Attempts Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 shadow-lg overflow-hidden backdrop-blur-xl relative">
        <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
            TOTAL RECORDS: {filteredAttempts.length}
          </span>
          <div className="w-64">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidate name..."
              className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-cyan-200 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold border-b border-slate-800">
              <tr>
                <th className="px-5 py-3">Student Name</th>
                <th className="px-5 py-3">Challenge Scenario</th>
                <th className="px-5 py-3">Mode</th>
                <th className="px-5 py-3">Time Spent</th>
                <th className="px-5 py-3">Score</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredAttempts.map((att) => {
                const challenge =
                  challenges.find((c) => c.id === att.challenge_id) ||
                  dbService.getChallengeById(att.challenge_id);
                return (
                  <tr key={att.id} className="hover:bg-slate-850/60 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-white">
                      {att.student_name || 'Student'}
                      <div className="text-[10px] text-slate-400 font-mono">
                        {att.student_email || 'soundarya.rv@pesce.ac.in'}
                      </div>
                    </td>

                    <td className="px-5 py-3.5 font-medium text-slate-200 max-w-xs truncate">
                      {challenge?.title || 'Practical Assessment Challenge'}
                    </td>

                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded font-mono font-bold text-[10px] ${
                          att.mode === 'practice'
                            ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                            : 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
                        }`}
                      >
                        {att.mode === 'practice' ? 'PRACTICE' : 'ASSESSMENT'}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-slate-300 font-mono">
                      {Math.floor(att.time_spent_seconds / 60)}m {att.time_spent_seconds % 60}s
                    </td>

                    <td className="px-5 py-3.5 font-bold font-mono text-sm text-cyan-400">
                      {att.final_score !== undefined ? `${att.final_score}/100` : '—'}
                    </td>

                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-slate-800 text-slate-300 uppercase">
                        {att.status}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectAttempt(att.id)}
                        className="text-xs font-mono font-bold px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-lg transition-all shadow-[0_0_12px_rgba(6,182,212,0.3)] inline-flex items-center space-x-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>INSPECT</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

