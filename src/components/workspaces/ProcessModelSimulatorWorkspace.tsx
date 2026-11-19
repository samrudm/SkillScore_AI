import React, { useState, useEffect } from 'react';
import {
  ProcessModelSimulatorData,
  ProcessPhaseItem,
} from '../../types/workspace';
import {
  GitBranch,
  Play,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Layers,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
  Clock,
  Sparkles,
} from 'lucide-react';

interface ProcessModelSimulatorProps {
  initialData?: ProcessModelSimulatorData;
  onChange: (data: ProcessModelSimulatorData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

export const ProcessModelSimulatorWorkspace: React.FC<ProcessModelSimulatorProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  const [selectedModel, setSelectedModel] = useState<ProcessModelSimulatorData['selectedModel']>(
    initialData?.selectedModel || 'Scrum / Agile'
  );

  const [modelJustification, setModelJustification] = useState<string>(
    initialData?.modelJustification ||
      'Given the high customer volatility and bi-weekly demo expectation, an iterative Scrum approach prevents expensive late-stage re-architecture. Incorporating a plan-driven architecture sign-off gate before sprint execution balances agility with non-negotiable security requirements.'
  );

  const [iterationLengthWeeks, setIterationLengthWeeks] = useState<number>(
    initialData?.iterationLengthWeeks || 2
  );

  const [phases, setPhases] = useState<ProcessPhaseItem[]>(
    initialData?.developmentPhases || [
      { id: 'p1', name: 'Requirements & Scope', durationWeeks: 2, hasReviewGate: true, deliverable: 'Prioritized Product Backlog & MoSCoW Specification' },
      { id: 'p2', name: 'Architecture & System Design', durationWeeks: 2, hasReviewGate: true, deliverable: 'Component Interfaces & Security Architecture' },
      { id: 'p3', name: 'Iterative Sprints & Implementation', durationWeeks: 6, hasReviewGate: true, deliverable: 'Tested Working Software Increments' },
      { id: 'p4', name: 'System Integration & Stress Testing', durationWeeks: 2, hasReviewGate: true, deliverable: 'Defect Report & Security Compliance Signoff' },
      { id: 'p5', name: 'Production Deployment & Handoff', durationWeeks: 1, hasReviewGate: true, deliverable: 'Live Production Release & Operational Runbook' },
    ]
  );

  const [stressTested, setStressTested] = useState<boolean>(Boolean(initialData?.activeStressScenario));
  const [activeScenario, setActiveScenario] = useState<string>(
    initialData?.activeStressScenario ||
      'Regulatory Authority announces mandatory AES-256 data localization protocol during Sprint 3 (Week 5).'
  );

  const [changeResponseProtocol, setChangeResponseProtocol] = useState<string>(
    initialData?.changeResponseProtocol ||
      'Under the selected Scrum model, the Product Owner evaluates whether this change impacts the current sprint goal. Because compliance is legally mandatory, the PO negotiates with the engineering team to swap equal story points from lower-priority features back to the product backlog, absorbing the encryption requirement into the upcoming sprint without delaying the final release date.'
  );

  // Dynamic simulation calculations
  const calculateMetrics = () => {
    let schedule = 88;
    let budget = 84;
    let quality = 92;
    let customer = 90;

    if (selectedModel === 'Waterfall') {
      if (stressTested) {
        schedule = 52; // Rigid waterfall suffers heavy delay under change
        budget = 58; // Rework cost is high
        quality = 86; // Process is thorough
        customer = 45; // Customer is unhappy due to delays and change resistance
      } else {
        schedule = 90;
        budget = 92;
        quality = 94;
        customer = 75;
      }
    } else if (selectedModel === 'Incremental') {
      if (stressTested) {
        schedule = 78;
        budget = 76;
        quality = 85;
        customer = 80;
      } else {
        schedule = 88;
        budget = 85;
        quality = 88;
        customer = 86;
      }
    } else if (selectedModel === 'Spiral') {
      if (stressTested) {
        schedule = 82;
        budget = 80;
        quality = 96; // Risk assessment catches defects
        customer = 82;
      } else {
        schedule = 80;
        budget = 78;
        quality = 95;
        customer = 84;
      }
    } else if (selectedModel === 'Scrum / Agile') {
      if (stressTested) {
        schedule = 92; // Agile easily accommodates mid-project pivots
        budget = 88;
        quality = 90;
        customer = 95; // Customer pleased with responsive pivot
      } else {
        schedule = 94;
        budget = 90;
        quality = 91;
        customer = 96;
      }
    } else if (selectedModel === 'Lean Software Development') {
      if (stressTested) {
        schedule = 95;
        budget = 94; // Eliminating waste reduces cost
        quality = 89;
        customer = 93;
      } else {
        schedule = 96;
        budget = 95;
        quality = 90;
        customer = 92;
      }
    }

    return {
      scheduleAdherence: schedule,
      budgetEfficiency: budget,
      qualityDefectRisk: quality,
      customerSatisfaction: customer,
    };
  };

  const metrics = calculateMetrics();

  // Sync state upward
  useEffect(() => {
    onChange({
      selectedModel,
      modelJustification,
      developmentPhases: phases,
      iterationLengthWeeks,
      activeStressScenario: stressTested ? activeScenario : undefined,
      simulatedMetrics: metrics,
      changeResponseProtocol,
    });
  }, [selectedModel, modelJustification, phases, iterationLengthWeeks, stressTested, activeScenario, changeResponseProtocol]);

  const handleSelectModel = (model: ProcessModelSimulatorData['selectedModel']) => {
    setSelectedModel(model);
    onAction('Selected Process Model in Simulator', { model });
  };

  const handleToggleGate = (phaseId: string) => {
    setPhases(
      phases.map((p) =>
        p.id === phaseId ? { ...p, hasReviewGate: !p.hasReviewGate } : p
      )
    );
    onAction('Toggled Phase Review Gate', { phaseId });
  };

  const handleTriggerStressTest = () => {
    setStressTested(true);
    onAction('Executed Mid-Project Change Stress Test', {
      scenario: activeScenario,
      model: selectedModel,
    });
  };

  const handleResetSimulation = () => {
    setStressTested(false);
    onAction('Reset Process Simulation');
  };

  return (
    <div className="space-y-8">
      {/* 1. Project Context & Environment Variables */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                1. Project Conditions & Lifecycle Model Selection
              </h3>
              <p className="text-xs text-slate-500">
                Analyze environmental constraints, volatility, and regulatory demands to select the optimal software process model.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="font-semibold text-slate-500">Constraint Profile:</span>
            <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold border border-rose-200">
              High Volatility
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 font-bold border border-amber-200">
              Strict Regulations
            </span>
          </div>
        </div>

        {/* Model Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
          {(
            [
              {
                id: 'Waterfall',
                title: 'Waterfall Model',
                subtitle: 'Linear Sequential',
                strength: 'Clear milestones & strict documentation',
                risk: 'High rework cost when requirements change',
              },
              {
                id: 'Incremental',
                title: 'Incremental Model',
                subtitle: 'Staged Deliveries',
                strength: 'Delivers core functionality early',
                risk: 'Requires careful system architecture upfront',
              },
              {
                id: 'Spiral',
                title: 'Spiral Model',
                subtitle: 'Risk-Driven Iterative',
                strength: 'Explicit risk assessment at every loop',
                risk: 'Complex management & expert dependency',
              },
              {
                id: 'Scrum / Agile',
                title: 'Scrum / Agile',
                subtitle: 'Empirical Time-boxed',
                strength: 'Rapid adaptation & continuous demo cadence',
                risk: 'Requires disciplined product ownership',
              },
              {
                id: 'Lean Software Development',
                title: 'Lean Software Dev',
                subtitle: 'Waste Elimination',
                strength: 'Fast cycle times & delayed commitment',
                risk: 'Requires highly cross-trained autonomous teams',
              },
            ] as const
          ).map((m) => {
            const isSelected = selectedModel === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectModel(m.id)}
                disabled={isReadOnly}
                className={`text-left p-3.5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 shadow-md ring-2 ring-blue-500/20'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-slate-900">{m.title}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />}
                  </div>
                  <span className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider block mb-2">
                    {m.subtitle}
                  </span>
                  <p className="text-[11px] text-slate-600 leading-snug mb-2">
                    <strong className="text-slate-700">Pro:</strong> {m.strength}
                  </p>
                </div>
                <div className="text-[10px] text-rose-600 bg-rose-50/70 p-1.5 rounded-lg border border-rose-100">
                  <strong>Risk:</strong> {m.risk}
                </div>
              </button>
            );
          })}
        </div>

        {/* Architectural Model Justification */}
        <div>
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
            Engineering Rationale for Chosen Model
          </label>
          <textarea
            rows={3}
            value={modelJustification}
            disabled={isReadOnly}
            onChange={(e) => setModelJustification(e.target.value)}
            placeholder="Contrast your chosen model with discarded alternatives based on volatility, team scale, and verification overhead..."
            className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* 2. Interactive Phase Configuration & Review Gates */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                2. Phase Configuration & Governance Review Points
              </h3>
              <p className="text-xs text-slate-500">
                Configure development timeline, review points, and iteration cadence.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-500 font-semibold">Iteration Length:</span>
            <select
              value={iterationLengthWeeks}
              disabled={isReadOnly}
              onChange={(e) => setIterationLengthWeeks(Number(e.target.value))}
              className="px-2.5 py-1 bg-slate-100 border border-slate-300 rounded-lg font-bold text-slate-800"
            >
              <option value={1}>1 Week (Hyper-Agile)</option>
              <option value={2}>2 Weeks (Standard Sprint)</option>
              <option value={3}>3 Weeks</option>
              <option value={4}>4 Weeks (Monthly Release)</option>
            </select>
          </div>
        </div>

        {/* Phase List with Review Gates */}
        <div className="space-y-3">
          {phases.map((phase, idx) => (
            <div
              key={phase.id}
              className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center space-x-3">
                <span className="w-6 h-6 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                  {idx + 1}
                </span>
                <div>
                  <span className="font-bold text-slate-900 block">{phase.name}</span>
                  <span className="text-[11px] text-slate-500">Deliverable: {phase.deliverable}</span>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <span className="font-mono text-slate-600 font-semibold">{phase.durationWeeks} Weeks</span>

                <button
                  type="button"
                  onClick={() => handleToggleGate(phase.id)}
                  disabled={isReadOnly}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all border flex items-center space-x-1.5 ${
                    phase.hasReviewGate
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-sm'
                      : 'bg-slate-200 text-slate-600 border-slate-300'
                  }`}
                >
                  <CheckCircle2 className={`w-3.5 h-3.5 ${phase.hasReviewGate ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span>{phase.hasReviewGate ? 'Gate Active' : 'No Gate'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Real-World Stress Simulator & Consequences */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white rounded-2xl p-6 shadow-xl border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-cyan-400 uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Real-Time Lifecycle Simulation Engine</span>
            </div>
            <h3 className="text-lg font-black text-white">
              Mid-Project Requirement Change & Volatility Test
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Inject realistic operational shocks to evaluate how your chosen model ({selectedModel}) responds.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            {!stressTested ? (
              <button
                type="button"
                onClick={handleTriggerStressTest}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold transition-all shadow-lg hover:shadow-cyan-500/25"
              >
                <Play className="w-4 h-4" />
                <span>Inject Shock & Simulate Outcome</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetSimulation}
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold transition-colors border border-white/10"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Shock</span>
              </button>
            )}
          </div>
        </div>

        {/* Active Shock Banner */}
        <div className="p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 mb-6 flex items-start space-x-3 text-xs">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-amber-300 block mb-0.5">Simulated Shaking Shock:</span>
            <span className="text-slate-200 leading-relaxed">{activeScenario}</span>
          </div>
        </div>

        {/* Simulated Performance Metrics Dashboard */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              Schedule Adherence
            </span>
            <div className="text-2xl font-black font-mono text-cyan-400">
              {metrics.scheduleAdherence}%
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">
              {metrics.scheduleAdherence >= 80 ? 'On Target' : 'Significant Slips Reported'}
            </span>
          </div>

          <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              Budget Efficiency
            </span>
            <div className="text-2xl font-black font-mono text-emerald-400">
              {metrics.budgetEfficiency}%
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">
              {metrics.budgetEfficiency >= 80 ? 'Controlled Rework' : 'Cost Overruns Incurred'}
            </span>
          </div>

          <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              Quality & Defect Prevention
            </span>
            <div className="text-2xl font-black font-mono text-purple-400">
              {metrics.qualityDefectRisk}%
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">
              Review Gates & Tests Active
            </span>
          </div>

          <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              Customer Satisfaction
            </span>
            <div className="text-2xl font-black font-mono text-amber-400">
              {metrics.customerSatisfaction}%
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">
              Based on responsiveness
            </span>
          </div>
        </div>

        {/* Change Response Protocol */}
        <div>
          <label className="text-xs font-bold text-slate-200 uppercase tracking-wider block mb-1.5">
            Engineering Protocol for Handling the Shock
          </label>
          <textarea
            rows={3}
            value={changeResponseProtocol}
            disabled={isReadOnly}
            onChange={(e) => setChangeResponseProtocol(e.target.value)}
            placeholder="Explain how your process absorbs or renegotiates this requirement shift..."
            className="w-full text-xs px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
};

