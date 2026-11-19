import React, { useState, useEffect } from 'react';
import {
  AgileWorkspaceData,
  BacklogItem,
  CustomerChangeRequest,
} from '../../types/workspace';
import {
  GitBranch,
  Layers,
  Plus,
  Trash2,
  Zap,
  ShieldAlert,
  Award,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  TrendingDown,
  AlertCircle,
  HelpCircle,
  Clock,
  Sparkles,
} from 'lucide-react';

interface AgileWorkspaceProps {
  initialData?: AgileWorkspaceData;
  onChange: (data: AgileWorkspaceData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

export const AgileWorkspace: React.FC<AgileWorkspaceProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  const [selectedProcessModel, setSelectedProcessModel] = useState<string>(
    initialData?.selectedProcessModel || 'Scrum Framework (with Plan-Driven Compliance Gates)'
  );

  const [modelJustification, setModelJustification] = useState<string>(
    initialData?.modelJustification ||
      'Given that the startup requires bi-weekly merchant demonstrations and continuous feature adaptation, Scrum provides the optimal empirical framework. However, because RBI regulations mandate strict data localization and PCI-DSS compliance audits, we integrate plan-driven Definition of Done (DoD) compliance gates rather than unconstrained agile.'
  );

  const [sprintDurationWeeks, setSprintDurationWeeks] = useState<number>(
    initialData?.sprintDurationWeeks || 2
  );

  const [sprintGoal, setSprintGoal] = useState<string>(
    initialData?.sprintGoal ||
      'Deliver an end-to-end sandbox UPI QR checkout flow with cryptographically signed payment receipts and PCI-DSS audit logging.'
  );

  const [backlog, setBacklog] = useState<BacklogItem[]>(
    initialData?.backlog || [
      {
        id: 'story-1',
        userStory:
          'As a mobile consumer, I want to scan dynamic merchant UPI QR codes and authorize payments via UPI PIN so that I can complete checkouts in under 3 seconds.',
        storyPoints: 5,
        priority: 'High',
        sprint: 1,
        acceptanceCriteria:
          'Payment callback verifies transaction status within 1.5s; generates an encrypted transaction reference ID; updates merchant ledger in real-time.',
        kanbanStatus: 'Done',
      },
      {
        id: 'story-2',
        userStory:
          'As a compliance officer, I want all transaction metadata to be stored within Indian geographic territory with AES-256 encryption so that we comply with RBI data localization norms.',
        storyPoints: 8,
        priority: 'High',
        sprint: 1,
        acceptanceCriteria:
          'Database logs verify Indian AWS region (ap-south-1); zero personal data leakage in debug logs; automated compliance checklist passes.',
        kanbanStatus: 'In Progress',
      },
      {
        id: 'story-3',
        userStory:
          'As a retail merchant, I want to receive immediate Webhook notifications upon successful customer payments so that goods can be handed over immediately.',
        storyPoints: 3,
        priority: 'Medium',
        sprint: 1,
        acceptanceCriteria:
          'Webhook retry mechanism with exponential backoff up to 5 attempts; signature verification header included in payload.',
        kanbanStatus: 'To Do',
      },
    ]
  );

  const [changeManagementStrategy, setChangeManagementStrategy] = useState<string>(
    initialData?.changeManagementStrategy ||
      'When an urgent regulatory mandate arrives mid-sprint, the Product Owner evaluates whether the change threatens the current Sprint Goal. If it is legally non-negotiable, the PO renegotiates sprint backlog items of equal story points with the team, moving lower-priority merchant features back to the product backlog. If the entire architecture must shift, the PO executes a formal Sprint Cancellation and triggers an emergency sprint.'
  );

  const [iterationDecisions, setIterationDecisions] = useState<string>(
    initialData?.iterationDecisions ||
      'Applying Lean tenets: 1. Eliminate Waste by automating API contract testing and eliminating duplicate manual QA; 2. Delay Commitment on loyalty point redemption algorithms until user payment telemetry confirms repeat merchant patterns.'
  );

  // Customer Change Request Simulation
  const [customerChange, setCustomerChange] = useState<CustomerChangeRequest>(
    initialData?.activeCustomerChange || {
      id: 'cr-mid-sprint',
      title: 'Customer Scope Injection: Face ID / Biometric Authentication',
      description:
        'Client requests biometric login authentication before transactions proceed. Estimated size: 5 Story Points.',
      requestedPoints: 5,
      urgency: 'Immediate',
      decision: 'Negotiate Next Sprint',
      decisionRationale:
        'The current sprint goal is focused exclusively on UPI transaction authorization and RBI data localization. Injecting 5 points mid-sprint would overload sprint capacity and jeopardize the core security audit. We negotiate this as Story #1 in the upcoming Sprint 2 backlog.',
    }
  );

  // Sync state upward
  useEffect(() => {
    onChange({
      selectedProcessModel,
      modelJustification,
      sprintDurationWeeks,
      sprintGoal,
      backlog,
      changeManagementStrategy,
      iterationDecisions,
      activeCustomerChange: customerChange,
    });
  }, [
    selectedProcessModel,
    modelJustification,
    sprintDurationWeeks,
    sprintGoal,
    backlog,
    changeManagementStrategy,
    iterationDecisions,
    customerChange,
  ]);

  const totalStoryPoints = backlog.reduce((sum, b) => sum + (Number(b.storyPoints) || 0), 0);
  const doneStoryPoints = backlog
    .filter((b) => b.kanbanStatus === 'Done')
    .reduce((sum, b) => sum + (Number(b.storyPoints) || 0), 0);
  const inProgressStoryPoints = backlog
    .filter((b) => b.kanbanStatus === 'In Progress')
    .reduce((sum, b) => sum + (Number(b.storyPoints) || 0), 0);

  const handleAddBacklogItem = () => {
    const newItem: BacklogItem = {
      id: `story-${Date.now()}`,
      userStory: 'As a [role], I want [feature] so that [benefit].',
      storyPoints: 3,
      priority: 'Medium',
      sprint: 1,
      acceptanceCriteria: 'Given..., When..., Then...',
      kanbanStatus: 'To Do',
    };
    setBacklog([...backlog, newItem]);
    onAction('Added user story to sprint backlog', { id: newItem.id });
  };

  const handleUpdateBacklog = (id: string, field: keyof BacklogItem, value: any) => {
    setBacklog(backlog.map((b) => (b.id === id ? { ...b, [field]: value } : b)));
    onAction(`Updated backlog item ${field}`, { id, value });
  };

  const handleMoveKanban = (id: string, newStatus: 'To Do' | 'In Progress' | 'Done') => {
    setBacklog(backlog.map((b) => (b.id === id ? { ...b, kanbanStatus: newStatus } : b)));
    onAction('Moved User Story on Kanban Board', { id, newStatus });
  };

  const handleRemoveBacklog = (id: string) => {
    setBacklog(backlog.filter((b) => b.id !== id));
    onAction('Removed user story from backlog', { id });
  };

  const handleSelectChangeDecision = (decision: CustomerChangeRequest['decision']) => {
    setCustomerChange((prev) => ({ ...prev, decision }));
    onAction('Responded to Customer Change Request', { decision });
  };

  return (
    <div className="space-y-8">
      {/* 1. Sprint Goal & Capacity Metrics */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                1. Sprint Goal & Capacity Planning
              </h3>
              <p className="text-xs text-slate-500">
                Time-boxed sprint commitment with story points, velocity target, and Definition of Done.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 font-mono text-xs">
            <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700 font-bold border border-slate-200">
              Committed: {totalStoryPoints} Pts
            </span>
            <span className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
              Completed: {doneStoryPoints} Pts
            </span>
            <span className="px-3 py-1 rounded-xl bg-amber-50 text-amber-700 font-bold border border-amber-200">
              In Flight: {inProgressStoryPoints} Pts
            </span>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Sprint Goal Statement
          </label>
          <input
            type="text"
            value={sprintGoal}
            disabled={isReadOnly}
            onChange={(e) => setSprintGoal(e.target.value)}
            className="w-full text-xs font-semibold px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        {/* Sprint Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span>Sprint Velocity Completion</span>
            <span>{totalStoryPoints > 0 ? Math.round((doneStoryPoints / totalStoryPoints) * 100) : 0}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden flex">
            <div
              className="bg-emerald-500 h-3 transition-all duration-300"
              style={{ width: `${totalStoryPoints > 0 ? (doneStoryPoints / totalStoryPoints) * 100 : 0}%` }}
              title="Done"
            ></div>
            <div
              className="bg-amber-400 h-3 transition-all duration-300"
              style={{ width: `${totalStoryPoints > 0 ? (inProgressStoryPoints / totalStoryPoints) * 100 : 0}%` }}
              title="In Progress"
            ></div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Kanban Board */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
              <Layers className="w-4 h-4" />
              <span>Interactive Workflow Engine</span>
            </div>
            <h3 className="text-base font-bold text-slate-900">
              2. Interactive Sprint Kanban Board
            </h3>
            <p className="text-xs text-slate-500">
              Move user stories across lifecycle columns to manage Work In Progress (WIP) and maintain delivery momentum.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddBacklogItem}
            disabled={isReadOnly}
            className="inline-flex items-center space-x-1.5 text-xs px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Add User Story</span>
          </button>
        </div>

        {/* 3 Live Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* TO DO COLUMN */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">To Do</span>
              </div>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                {backlog.filter((b) => (b.kanbanStatus || 'To Do') === 'To Do').length}
              </span>
            </div>

            <div className="space-y-3 flex-1">
              {backlog
                .filter((b) => (b.kanbanStatus || 'To Do') === 'To Do')
                .map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow transition-all space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {item.priority}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-mono">
                        {item.storyPoints} pts
                      </span>
                    </div>

                    <p className="font-semibold text-slate-800 leading-snug line-clamp-3">
                      {item.userStory}
                    </p>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleRemoveBacklog(item.id)}
                        disabled={isReadOnly || backlog.length <= 1}
                        className="text-slate-400 hover:text-rose-600 text-[11px]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMoveKanban(item.id, 'In Progress')}
                        disabled={isReadOnly}
                        className="inline-flex items-center space-x-1 text-[11px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg"
                      >
                        <span>Start Work</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* IN PROGRESS COLUMN */}
          <div className="bg-amber-50/50 rounded-2xl p-4 border border-amber-200/80 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-amber-200 mb-3">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span>
                <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">In Progress</span>
              </div>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                {backlog.filter((b) => b.kanbanStatus === 'In Progress').length}
              </span>
            </div>

            <div className="space-y-3 flex-1">
              {backlog
                .filter((b) => b.kanbanStatus === 'In Progress')
                .map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 bg-white rounded-xl border border-amber-300 shadow-sm hover:shadow transition-all space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                        {item.priority}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-mono">
                        {item.storyPoints} pts
                      </span>
                    </div>

                    <p className="font-semibold text-slate-800 leading-snug line-clamp-3">
                      {item.userStory}
                    </p>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleMoveKanban(item.id, 'To Do')}
                        disabled={isReadOnly}
                        className="inline-flex items-center space-x-1 text-[11px] font-bold text-slate-500 hover:text-slate-800"
                      >
                        <ArrowLeft className="w-3 h-3" />
                        <span>Return</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMoveKanban(item.id, 'Done')}
                        disabled={isReadOnly}
                        className="inline-flex items-center space-x-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded-lg"
                      >
                        <span>Mark Done</span>
                        <CheckCircle2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* DONE COLUMN */}
          <div className="bg-emerald-50/50 rounded-2xl p-4 border border-emerald-200/80 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-emerald-200 mb-3">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">Done (Accepted)</span>
              </div>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {backlog.filter((b) => b.kanbanStatus === 'Done').length}
              </span>
            </div>

            <div className="space-y-3 flex-1">
              {backlog
                .filter((b) => b.kanbanStatus === 'Done')
                .map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 bg-white rounded-xl border border-emerald-300 shadow-sm space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        Verified
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-mono">
                        {item.storyPoints} pts
                      </span>
                    </div>

                    <p className="font-medium text-slate-700 line-through leading-snug line-clamp-3">
                      {item.userStory}
                    </p>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleMoveKanban(item.id, 'In Progress')}
                        disabled={isReadOnly}
                        className="inline-flex items-center space-x-1 text-[11px] font-bold text-slate-500 hover:text-slate-800"
                      >
                        <ArrowLeft className="w-3 h-3" />
                        <span>Re-open</span>
                      </button>

                      <span className="text-[10px] text-emerald-700 font-bold flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>DoD Verified</span>
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Live Burndown Chart & Velocity Tracking */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                3. Sprint Burndown Chart (10-Day Timeline)
              </h3>
              <p className="text-xs text-slate-500">
                Tracks remaining work against the ideal linear velocity trajectory.
              </p>
            </div>
          </div>

          <span className="text-xs font-mono font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-xl border border-purple-200">
            Remaining: {totalStoryPoints - doneStoryPoints} Pts
          </span>
        </div>

        {/* Visual SVG Burndown Chart */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
          <div className="h-44 w-full flex items-end justify-between gap-2 pt-6 pb-2 px-4 relative">
            {/* Guide line */}
            <div className="absolute top-6 left-4 right-4 border-b border-dashed border-slate-300"></div>
            <div className="absolute top-1/2 left-4 right-4 border-b border-dashed border-slate-300"></div>

            {[
              { day: 'Day 1', ideal: 100, actual: 100 },
              { day: 'Day 2', ideal: 90, actual: 100 },
              { day: 'Day 3', ideal: 80, actual: 95 },
              { day: 'Day 4', ideal: 70, actual: 85 },
              { day: 'Day 5', ideal: 60, actual: 70 },
              { day: 'Day 6', ideal: 50, actual: 60 },
              { day: 'Day 7', ideal: 40, actual: 45 },
              { day: 'Day 8', ideal: 30, actual: 30 },
              { day: 'Day 9', ideal: 20, actual: 15 },
              {
                day: 'Day 10',
                ideal: 0,
                actual: totalStoryPoints > 0 ? Math.round(((totalStoryPoints - doneStoryPoints) / totalStoryPoints) * 100) : 0,
              },
            ].map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center justify-end h-full z-10">
                <div className="w-full flex justify-center space-x-1 items-end h-32">
                  {/* Ideal Bar */}
                  <div
                    className="w-2.5 bg-slate-300 rounded-t"
                    style={{ height: `${d.ideal}%` }}
                    title={`Ideal: ${d.ideal}%`}
                  ></div>
                  {/* Actual Bar */}
                  <div
                    className={`w-2.5 rounded-t transition-all duration-300 ${
                      i === 9
                        ? d.actual === 0
                          ? 'bg-emerald-500'
                          : 'bg-indigo-600'
                        : 'bg-indigo-500'
                    }`}
                    style={{ height: `${Math.max(d.actual, 4)}%` }}
                    title={`Actual: ${d.actual}%`}
                  ></div>
                </div>
                <span className="text-[10px] text-slate-500 font-mono mt-2">{d.day}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center space-x-6 text-xs font-semibold text-slate-600 mt-2">
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 bg-slate-300 rounded"></span>
              <span>Ideal Burn</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 bg-indigo-500 rounded"></span>
              <span>Actual Burn Remaining</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Customer Change Request Simulator */}
      <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-xl border border-indigo-800">
        <div className="flex items-center space-x-2 text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">
          <Sparkles className="w-4 h-4" />
          <span>Simulated Customer Change Request</span>
        </div>
        <h3 className="text-base font-bold text-white mb-2">
          {customerChange.title}
        </h3>
        <p className="text-xs text-slate-300 mb-5 leading-relaxed bg-white/10 p-3.5 rounded-xl border border-white/10">
          {customerChange.description}
        </p>

        <div className="space-y-4">
          <span className="text-xs font-bold text-slate-200 uppercase tracking-wider block">
            Select Your Product Engineering Response:
          </span>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                id: 'Negotiate Next Sprint',
                title: 'Negotiate to Next Sprint (Recommended)',
                desc: 'Protect current sprint commitment; prioritize in Sprint 2 backlog.',
              },
              {
                id: 'Accept Current Sprint',
                title: 'Accept into Current Sprint',
                desc: 'Swap equal story points (5 pts) out of current sprint back to backlog.',
              },
              {
                id: 'Cancel Sprint & Re-plan',
                title: 'Cancel Sprint & Emergency Re-plan',
                desc: 'Extreme measure if change makes current sprint goal completely obsolete.',
              },
            ].map((opt) => {
              const isSelected = customerChange.decision === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectChangeDecision(opt.id as any)}
                  disabled={isReadOnly}
                  className={`text-left p-3.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 ring-2 ring-cyan-400/30 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span className="text-xs font-bold block mb-1">{opt.title}</span>
                  <span className="text-[11px] text-slate-300 leading-snug">{opt.desc}</span>
                </button>
              );
            })}
          </div>

          <div>
            <label className="text-xs font-bold text-slate-200 uppercase tracking-wider block mb-1.5">
              Decision Justification & Stakeholder Trade-off Analysis
            </label>
            <textarea
              rows={3}
              value={customerChange.decisionRationale || ''}
              disabled={isReadOnly}
              onChange={(e) =>
                setCustomerChange((prev) => ({ ...prev, decisionRationale: e.target.value }))
              }
              placeholder="Explain how this decision balances velocity, sprint commitment, and customer satisfaction..."
              className="w-full text-xs px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
