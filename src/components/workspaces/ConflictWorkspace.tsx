import React, { useState, useEffect } from 'react';
import { ConflictWorkspaceData } from '../../types/workspace';
import { Users2, ShieldAlert, CheckCircle2, MessageSquare } from 'lucide-react';

interface ConflictWorkspaceProps {
  initialData?: ConflictWorkspaceData;
  onChange: (data: ConflictWorkspaceData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

export const ConflictWorkspace: React.FC<ConflictWorkspaceProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  const [conflictSummary, setConflictSummary] = useState<string>(
    initialData?.conflictSummary ||
      'A contentious dispute has broken out between the Lead Software Architect and the Product Manager: the Architect refuses to authorize deployment without comprehensive automated end-to-end integration test suites to safeguard architectural integrity, while the Product Manager demands bypassing integration testing to launch before the high-revenue festive Diwali sale window.'
  );

  const [identifiedRootCause, setIdentifiedRootCause] = useState<ConflictWorkspaceData['identifiedRootCause']>(
    initialData?.identifiedRootCause || 'Schedule Pressure'
  );

  const [managementResponseStyle, setManagementResponseStyle] = useState<ConflictWorkspaceData['managementResponseStyle']>(
    initialData?.managementResponseStyle || 'Collaborating / Problem Solving'
  );

  const [responseJustification, setResponseJustification] = useState<string>(
    initialData?.responseJustification ||
      'Collaborating (high assertiveness, high cooperation) is the only style that preserves both vital objectives: commercial viability (capturing festive sales) and architectural safety (preventing catastrophic checkout outages). Forcing would alienate senior engineering talent, while avoiding leads to project paralysis.'
  );

  const [stepByStepActionPlan, setStepByStepActionPlan] = useState<string>(
    initialData?.stepByStepActionPlan ||
      '1. Convene a time-boxed 60-minute joint mediation session establishing shared alignment on revenue goals and brand safety.\n2. Formulate a phased deployment compromise: implement automated testing exclusively for the critical revenue path (Payment Gateway & Cart Checkout), deferring non-essential microservice test suites to Post-Diwali Sprint 7.\n3. Implement a Canary release strategy deploying the new build to 5% of traffic, with automated rollback to the legacy monolith on error thresholds.'
  );

  const [teamRestorationStrategy, setTeamRestorationStrategy] = useState<string>(
    initialData?.teamRestorationStrategy ||
      'Conduct a blameless post-mortem retrospective after the festive sale; formalize an explicit Definition of Done (DoD) signed by both Engineering and Product leads to prevent recurrence of deployment disputes.'
  );

  // Sync state upward
  useEffect(() => {
    onChange({
      conflictSummary,
      identifiedRootCause,
      managementResponseStyle,
      responseJustification,
      stepByStepActionPlan,
      teamRestorationStrategy,
    });
  }, [
    conflictSummary,
    identifiedRootCause,
    managementResponseStyle,
    responseJustification,
    stepByStepActionPlan,
    teamRestorationStrategy,
  ]);

  return (
    <div className="space-y-8">
      {/* 1. Incident Breakdown & Root Cause */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2.5 bg-rose-50 text-rose-600 rounded-lg">
            <Users2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              1. Team Engineering Conflict Diagnosis
            </h3>
            <p className="text-xs text-slate-500">
              Deconstruct the divergent motivations, professional pressures, and psychological factors fueling the dispute.
            </p>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Conflict Situation Summary
          </label>
          <textarea
            rows={3}
            value={conflictSummary}
            disabled={isReadOnly}
            onChange={(e) => setConflictSummary(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Primary Underlying Root Cause (Sommerville & Thomas-Kilmann Models)
          </label>
          <select
            value={identifiedRootCause}
            disabled={isReadOnly}
            onChange={(e) => {
              setIdentifiedRootCause(e.target.value as any);
              onAction('Diagnosed conflict root cause', { cause: e.target.value });
            }}
            className="w-full text-xs font-semibold px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
          >
            <option value="Schedule Pressure">Schedule Pressure & Competing Timelines (Speed vs Quality)</option>
            <option value="Technical Disagreement">Technical & Architectural Philosophy Disagreement</option>
            <option value="Resource Scarcity">Resource Scarcity & Capacity Allocation</option>
            <option value="Role Ambiguity">Role Ambiguity & Veto Authority Ownership</option>
            <option value="Communication Breakdown">Communication Breakdown & Lack of Shared Empathy</option>
            <option value="Requirement Volatility">Requirement Volatility & Late Scope Changes</option>
          </select>
        </div>
      </div>

      {/* 2. Management Response Style & Justification */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              2. Conflict Resolution Style Selection & Justification
            </h3>
            <p className="text-xs text-slate-500">
              Select the appropriate mediation mode from formal software project management literature.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Selected Management Style
            </label>
            <select
              value={managementResponseStyle}
              disabled={isReadOnly}
              onChange={(e) => {
                setManagementResponseStyle(e.target.value as any);
                onAction('Selected conflict resolution style', { style: e.target.value });
              }}
              className="w-full text-xs font-bold px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            >
              <option value="Collaborating / Problem Solving">
                Collaborating / Problem Solving (Win-Win Integrative Solution)
              </option>
              <option value="Compromising">Compromising (Moderate Assertiveness & Cooperation)</option>
              <option value="Smoothing / Accommodating">Smoothing / Accommodating (Yielding to Product)</option>
              <option value="Forcing / Competing">Forcing / Competing (Mandating Architect Veto)</option>
              <option value="Avoiding / Withdrawing">Avoiding / Withdrawing (Postponing Resolution)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Resolution Strategy Rationale
            </label>
            <textarea
              rows={3}
              value={responseJustification}
              disabled={isReadOnly}
              onChange={(e) => setResponseJustification(e.target.value)}
              placeholder="Explain why this style is the most effective..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* 3. Phased Action Plan & Team Restoration */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-900 mb-1">
            3. Step-by-Step Executable Mediation Roadmap
          </h4>
          <p className="text-xs text-slate-500 mb-2">
            Actionable meeting agenda, compromised quality gates, and canary deployment milestones.
          </p>
          <textarea
            rows={5}
            value={stepByStepActionPlan}
            disabled={isReadOnly}
            onChange={(e) => setStepByStepActionPlan(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-900 mb-1">
            4. Post-Resolution Team Restoration & Governance
          </h4>
          <p className="text-xs text-slate-500 mb-2">
            Rebuilding psychological safety, conducting retrospectives, and preventing future escalation.
          </p>
          <textarea
            rows={5}
            value={teamRestorationStrategy}
            disabled={isReadOnly}
            onChange={(e) => setTeamRestorationStrategy(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </div>
  );
};

