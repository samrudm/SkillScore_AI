import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import {
  Award,
  TrendingUp,
  CheckCircle,
  AlertTriangle,
  BookOpen,
  Shield,
  Layers,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

export const SkillProfilePage: React.FC = () => {
  const { user } = useAuth();
  const { studentCompetencies, course, outcomes, attempts } = useCourse();

  const studentAttempts = attempts.filter((a) => a.student_id === user?.id);
  const completedAttempts = studentAttempts.filter((a) => a.status === 'evaluated');
  const hasEvaluatedAttempts = completedAttempts.length > 0;

  const competencies =
    hasEvaluatedAttempts && studentCompetencies.length > 0
      ? studentCompetencies
      : outcomes.length > 0
      ? outcomes.map((co) => ({
          competency: `${co.co_code}: ${co.description.split('.')[0].slice(0, 36)}`,
          score: 0,
          evidence_count: 0,
        }))
      : [
          { competency: `${course.course_name} Fundamentals (CO1)`, score: 0, evidence_count: 0 },
          { competency: 'Applied Analysis & Design (CO2)', score: 0, evidence_count: 0 },
          { competency: 'Testing & Quality Assurance (CO3)', score: 0, evidence_count: 0 },
          { competency: 'System Optimization (CO4)', score: 0, evidence_count: 0 },
          { competency: 'Performance Evaluation (CO5)', score: 0, evidence_count: 0 },
        ];

  const radarData = competencies.map((c) => ({
    subject: c.competency.split(' ')[0],
    fullName: c.competency,
    score: c.score,
    fullMark: 100,
  }));

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-mono">
      {/* Header */}
      <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_30px_rgba(6,182,212,0.1)] relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1">
              <Award className="w-4 h-4" />
              <span>ACCREDITED COMPETENCY MATRIX // TELEMETRY</span>
            </div>
            <h1 className="text-2xl font-black text-slate-100 tracking-tight">
              PRACTICAL COMPETENCY RADAR & EVIDENCE PORTFOLIO
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {user?.full_name} • {course.institution} • Course: <span className="text-cyan-400 font-bold">{course.course_code}</span>
            </p>
          </div>

          <div className="px-4 py-2 bg-cyan-950/80 border border-cyan-500/40 rounded-xl text-center shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <span className="text-[10px] text-cyan-400 font-bold uppercase block tracking-wider">
              {hasEvaluatedAttempts ? 'Cumulative Attainment' : 'Telemetry Status'}
            </span>
            <span className="text-xl font-black text-cyan-300 font-mono">
              {hasEvaluatedAttempts
                ? `${Math.round(
                    competencies.reduce((sum, c) => sum + c.score, 0) / (competencies.length || 1)
                  )}/100`
                : '0/100'}
            </span>
            <span className="text-[10px] text-slate-400 block font-mono">
              {hasEvaluatedAttempts ? 'Verified Aggregate' : 'Pending First Evaluation'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Split: Radar Chart (Left) + Detailed Competencies (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_20px_rgba(6,182,212,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              <span>MULTI-AXIS COMPETENCY RADAR</span>
            </h3>
            <span className="text-xs text-cyan-400/80 font-mono">
              {hasEvaluatedAttempts ? '100% SCALE' : '0% BASELINE (PENDING)'}
            </span>
          </div>

          {!hasEvaluatedAttempts && (
            <div className="p-3 mb-3 rounded-xl bg-slate-950/80 border border-cyan-500/30 text-xs text-cyan-300 flex items-center space-x-2">
              <Shield className="w-4 h-4 text-cyan-400 flex-shrink-0" />
              <span>Awaiting initial evaluation telemetry. Complete challenges to map your verified multi-axis competencies.</span>
            </div>
          )}

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }} />
                <PolarRadiusAxis domain={[0, 100]} angle={30} stroke="#475569" tick={{ fill: '#64748b' }} />
                <Radar
                  name="Student Competency"
                  dataKey="score"
                  stroke="#06b6d4"
                  fill="#06b6d4"
                  fillOpacity={0.35}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#030712', borderColor: '#06b6d4', borderRadius: '12px', color: '#e2e8f0', fontFamily: 'monospace' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_20px_rgba(6,182,212,0.08)] space-y-4">
          <h3 className="text-base font-bold text-slate-100 tracking-tight">
            COMPETENCY AUDIT & EVIDENCE TRACEABILITY
          </h3>
          <p className="text-xs text-slate-400">
            Scores are deterministically mapped to verified submission logs and explicit Bloom rubric criteria.
          </p>

          <div className="space-y-3 pt-2">
            {competencies.map((comp, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-cyan-500/40 transition-colors space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-xs text-slate-200">{comp.competency}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full font-mono ${
                        comp.score >= 85
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                          : comp.score >= 70
                          ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                          : comp.score > 0
                          ? 'bg-amber-950 text-amber-300 border border-amber-500/40'
                          : 'bg-slate-900 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {comp.score >= 85
                        ? 'MASTERED'
                        : comp.score >= 70
                        ? 'COMPETENT'
                        : comp.score > 0
                        ? 'DEVELOPING'
                        : 'PENDING'}
                    </span>
                  </div>

                  <span className="text-sm font-bold font-mono text-cyan-400">
                    {comp.score}%
                  </span>
                </div>

                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full ${
                      comp.score >= 85
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                        : comp.score >= 70
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]'
                        : comp.score > 0
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-400 shadow-[0_0_10px_rgba(245,158,11,0.5)]'
                        : 'bg-slate-800 w-0'
                    }`}
                    style={{ width: `${comp.score}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 font-mono">
                  <span>Evidence: {comp.evidence_count || 0} Verified Submissions</span>
                  <span className="text-cyan-400/80">{course.course_code} ACCREDITED</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

