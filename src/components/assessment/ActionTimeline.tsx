import React from 'react';
import { StudentAction } from '../../types';
import { Clock, CheckCircle2, FileEdit, PlusCircle, Settings, Send, Eye } from 'lucide-react';

interface ActionTimelineProps {
  actions: StudentAction[];
}

export const ActionTimeline: React.FC<ActionTimelineProps> = ({ actions }) => {
  if (actions.length === 0) {
    return (
      <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl border border-slate-200 text-xs">
        No recorded actions available for this session.
      </div>
    );
  }

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return isoString;
    }
  };

  const getActionIcon = (type: string) => {
    const lower = type.toLowerCase();
    if (lower.includes('submit')) return <Send className="w-4 h-4 text-emerald-600" />;
    if (lower.includes('add') || lower.includes('create')) return <PlusCircle className="w-4 h-4 text-blue-600" />;
    if (lower.includes('open') || lower.includes('view')) return <Eye className="w-4 h-4 text-indigo-600" />;
    if (lower.includes('compute') || lower.includes('calculate')) return <Settings className="w-4 h-4 text-cyan-600" />;
    return <FileEdit className="w-4 h-4 text-purple-600" />;
  };

  return (
    <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-lg backdrop-blur-xl relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent"></div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Clock className="w-5 h-5 text-cyan-400 animate-pulse" />
          <h3 className="text-base font-bold text-white font-mono">
            STUDENT ACTION & PROCESS EVIDENCE TIMELINE
          </h3>
        </div>
        <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-mono font-semibold shadow-[0_0_10px_rgba(6,182,212,0.2)]">
          {actions.length} RECORDED STEPS
        </span>
      </div>

      <p className="text-xs text-slate-400 mb-6 leading-relaxed font-mono">
        This timeline captures verified behavioral decision interactions throughout the assessment session, providing verifiable process telemetry for faculty review.
      </p>

      <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-cyan-500/30">
        {actions.map((act, idx) => (
          <div key={act.id || idx} className="relative flex items-start space-x-3">
            {/* Dot / Icon */}
            <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-slate-950 border-2 border-cyan-500/60 flex items-center justify-center text-xs shadow-[0_0_8px_rgba(6,182,212,0.5)]">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            </div>

            <div className="flex-1 bg-slate-950/60 rounded-xl p-3 border border-slate-800/90 hover:border-cyan-500/40 transition-colors">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center space-x-2">
                  {getActionIcon(act.action_type)}
                  <span className="text-xs font-bold text-slate-200 font-mono">{act.action_type}</span>
                </div>
                <span className="text-[11px] font-mono text-cyan-400">
                  {formatTime(act.created_at)}
                </span>
              </div>

              {act.action_data && Object.keys(act.action_data).length > 0 && (
                <div className="mt-1 text-[11px] font-mono text-slate-400 bg-slate-900/90 p-2 rounded-lg border border-slate-800 shadow-inner">
                  {JSON.stringify(act.action_data)}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

