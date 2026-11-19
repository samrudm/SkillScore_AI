import React, { useState, useEffect } from 'react';
import { RiskWorkspaceData, RiskItem } from '../../types/workspace';
import { AlertTriangle, Plus, Trash2, Shield, Eye } from 'lucide-react';

interface RiskWorkspaceProps {
  initialData?: RiskWorkspaceData;
  onChange: (data: RiskWorkspaceData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

export const RiskWorkspace: React.FC<RiskWorkspaceProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  const [risks, setRisks] = useState<RiskItem[]>(
    initialData?.risks || [
      {
        id: 'rsk-1',
        description: 'Legacy relational database schema tightly coupled across new microservices, creating high data sync latency and locking contention.',
        category: 'Technical',
        probability: 4,
        impact: 5,
        exposure: 20,
        priority: 'High',
        mitigationStrategy:
          'Implement the Strangler Fig pattern with change data capture (Debezium/Kafka) to decouple reads from legacy writes iteratively.',
        contingencyPlan:
          'Maintain legacy database read-only replicas as immediate rollback target if sync lag exceeds 2 seconds during peak load.',
      },
      {
        id: 'rsk-2',
        description: 'Third-party cloud migration vendor experienced 40% staff turnover, delaying production Kubernetes cluster configuration.',
        category: 'Project Management',
        probability: 4,
        impact: 4,
        exposure: 16,
        priority: 'High',
        mitigationStrategy:
          'Pair in-house senior DevOps engineers alongside incoming vendor staff; enforce Infrastructure as Code (Terraform) version control to eliminate tacit knowledge dependency.',
        contingencyPlan:
          'Contract pre-vetted AWS certified freelance platform engineers on emergency retainer.',
      },
      {
        id: 'rsk-3',
        description: 'Bypassing automated integration tests for festive launch causes payment checkout failure under peak concurrency.',
        category: 'Technical',
        probability: 3,
        impact: 5,
        exposure: 15,
        priority: 'High',
        mitigationStrategy:
          'Institute automated regression smoke tests focused exclusively on core payment checkout flows; canary release to 5% of users initially.',
        contingencyPlan:
          'One-click automated DNS switchback to the legacy monolithic payment processor.',
      },
    ]
  );

  const [overallRiskAssessment, setOverallRiskAssessment] = useState<string>(
    initialData?.overallRiskAssessment ||
      'The cloud migration carries an elevated risk profile due to compounding technical debt and vendor attrition. However, by establishing automated regression gates and deploying canary releases, the highest exposure risks (Exposure >= 15) can be effectively controlled.'
  );

  const [monitoringPlan, setMonitoringPlan] = useState<string>(
    initialData?.monitoringPlan ||
      'Weekly risk register review in sprint retrospectives; automated Prometheus alerts on microservice sync lag; daily vendor burndown tracking.'
  );

  // Sync state upward
  useEffect(() => {
    onChange({
      risks,
      overallRiskAssessment,
      monitoringPlan,
    });
  }, [risks, overallRiskAssessment, monitoringPlan]);

  const handleAddRisk = () => {
    const newRisk: RiskItem = {
      id: `rsk-${Date.now()}`,
      description: '',
      category: 'Technical',
      probability: 3,
      impact: 3,
      exposure: 9,
      priority: 'Medium',
      mitigationStrategy: '',
      contingencyPlan: '',
    };
    setRisks([...risks, newRisk]);
    onAction('Added project risk', { id: newRisk.id });
  };

  const handleUpdateRisk = (id: string, field: keyof RiskItem, value: any) => {
    setRisks(
      risks.map((r) => {
        if (r.id !== id) return r;
        const updated = { ...r, [field]: value };
        // Recompute exposure if probability or impact changes
        if (field === 'probability' || field === 'impact') {
          const p = field === 'probability' ? Number(value) : r.probability;
          const i = field === 'impact' ? Number(value) : r.impact;
          updated.exposure = p * i;
          updated.priority = updated.exposure >= 15 ? 'High' : updated.exposure >= 8 ? 'Medium' : 'Low';
        }
        return updated;
      })
    );
    onAction(`Updated risk ${field}`, { id, value });
  };

  const handleRemoveRisk = (id: string) => {
    setRisks(risks.filter((r) => r.id !== id));
    onAction('Removed risk', { id });
  };

  return (
    <div className="space-y-8">
      {/* 1. Risk Register & Exposure Matrix */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-rose-50 text-rose-600 rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                1. Project Risk Register & Exposure Matrix (P × I)
              </h3>
              <p className="text-xs text-slate-500">
                Quantify likelihood (1-5) and impact (1-5); compute mathematical risk exposure to prioritize engineering intervention.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddRisk}
            disabled={isReadOnly}
            className="inline-flex items-center space-x-1.5 text-xs px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Risk Item</span>
          </button>
        </div>

        <div className="space-y-4">
          {risks.map((r, idx) => (
            <div
              key={r.id}
              className={`p-4 rounded-xl border transition-all ${
                r.priority === 'High'
                  ? 'bg-rose-50/40 border-rose-200'
                  : r.priority === 'Medium'
                  ? 'bg-amber-50/40 border-amber-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                    RISK-{idx + 1}
                  </span>
                  <select
                    value={r.category}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateRisk(r.id, 'category', e.target.value)}
                    className="text-xs font-semibold px-2 py-1 bg-white border border-slate-300 rounded"
                  >
                    <option value="Technical">Technical Domain</option>
                    <option value="Project Management">Project Management</option>
                    <option value="People & Team">People & Team</option>
                    <option value="Organizational">Organizational / Commercial</option>
                    <option value="Requirement & Scope">Requirement & Scope</option>
                  </select>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1 text-xs">
                    <span className="text-slate-500">Prob:</span>
                    <select
                      value={r.probability}
                      disabled={isReadOnly}
                      onChange={(e) => handleUpdateRisk(r.id, 'probability', Number(e.target.value))}
                      className="px-1.5 py-1 bg-white border border-slate-300 rounded font-bold"
                    >
                      <option value={1}>1 (Rare)</option>
                      <option value={2}>2 (Low)</option>
                      <option value={3}>3 (Med)</option>
                      <option value={4}>4 (High)</option>
                      <option value={5}>5 (Certain)</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-1 text-xs">
                    <span className="text-slate-500">Imp:</span>
                    <select
                      value={r.impact}
                      disabled={isReadOnly}
                      onChange={(e) => handleUpdateRisk(r.id, 'impact', Number(e.target.value))}
                      className="px-1.5 py-1 bg-white border border-slate-300 rounded font-bold"
                    >
                      <option value={1}>1 (Negligible)</option>
                      <option value={2}>2 (Minor)</option>
                      <option value={3}>3 (Moderate)</option>
                      <option value={4}>4 (Critical)</option>
                      <option value={5}>5 (Catastrophic)</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-1 text-xs font-mono font-bold">
                    <span className="text-slate-500">Exposure:</span>
                    <span
                      className={`px-2 py-0.5 rounded ${
                        r.exposure >= 15
                          ? 'bg-rose-200 text-rose-900'
                          : r.exposure >= 8
                          ? 'bg-amber-200 text-amber-900'
                          : 'bg-emerald-200 text-emerald-900'
                      }`}
                    >
                      {r.exposure} ({r.priority})
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveRisk(r.id)}
                    disabled={isReadOnly || risks.length <= 1}
                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mb-3">
                <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
                  Risk Description & Vulnerability Root
                </label>
                <textarea
                  rows={2}
                  value={r.description}
                  disabled={isReadOnly}
                  onChange={(e) => handleUpdateRisk(r.id, 'description', e.target.value)}
                  placeholder="Describe the risk event, triggering conditions, and immediate consequence..."
                  className="w-full text-xs px-3 py-1.5 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block mb-1 flex items-center space-x-1">
                    <Shield className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Proactive Mitigation Strategy (Preventative Action)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={r.mitigationStrategy}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateRisk(r.id, 'mitigationStrategy', e.target.value)}
                    placeholder="Specific architectural or management steps taken right now to reduce probability or impact..."
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-emerald-300 rounded text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block mb-1 flex items-center space-x-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Reactive Contingency Plan (Triggered if Risk Materializes)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={r.contingencyPlan}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateRisk(r.id, 'contingencyPlan', e.target.value)}
                    placeholder="Emergency fallback procedure executed if the risk occurs..."
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-amber-300 rounded text-slate-800"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Overall Assessment & Monitoring Protocol */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-900 mb-1">
            2. Overall Project Risk Assessment Synthesis
          </h4>
          <p className="text-xs text-slate-500 mb-2">
            Synthesize collective risk posture and viability of the project timeline.
          </p>
          <textarea
            rows={4}
            value={overallRiskAssessment}
            disabled={isReadOnly}
            onChange={(e) => setOverallRiskAssessment(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-900 mb-1">
            3. Ongoing Risk Monitoring & Early Warning Protocol
          </h4>
          <p className="text-xs text-slate-500 mb-2">
            How will risks be tracked weekly, and what early warning thresholds trigger contingency plans?
          </p>
          <textarea
            rows={4}
            value={monitoringPlan}
            disabled={isReadOnly}
            onChange={(e) => setMonitoringPlan(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-rose-500"
          />
        </div>
      </div>
    </div>
  );
};

