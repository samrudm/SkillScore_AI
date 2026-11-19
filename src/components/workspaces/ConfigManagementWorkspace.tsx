import React, { useState, useEffect } from 'react';
import { ConfigManagementWorkspaceData, ChangeRequestItem } from '../../types/workspace';
import { GitCommit, Plus, Trash2, Tag, RefreshCw } from 'lucide-react';

interface ConfigManagementWorkspaceProps {
  initialData?: ConfigManagementWorkspaceData;
  onChange: (data: ConfigManagementWorkspaceData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

export const ConfigManagementWorkspace: React.FC<ConfigManagementWorkspaceProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  const [changeRequests, setChangeRequests] = useState<ChangeRequestItem[]>(
    initialData?.changeRequests || [
      {
        id: 'cr-1',
        crId: 'CR-104',
        requester: 'Chief Marketing Officer',
        description: 'Add dynamic promotional discount pop-up on the shopping cart checkout page.',
        affectedComponents: 'CartUI, DiscountMicroservice, UserTelemetrySession',
        impactAssessment:
          'Medium frontend impact; could degrade cart checkout latency if external discount API fails to respond within 500ms.',
        decision: 'Approve',
        decisionRationale:
          'Approved on the condition that discount resolution is wrapped in a 300ms circuit breaker that falls back to zero-discount without blocking customer purchase.',
      },
      {
        id: 'cr-2',
        crId: 'CR-105',
        requester: 'Payment Gateway Integration Partner',
        description: 'Upgrade OAuth2 webhook cipher to SHA-384 and deprecate TLS 1.1 endpoints.',
        affectedComponents: 'PaymentCallbackListener, SSLConfig, API Gateway',
        impactAssessment:
          'High security impact; failure to implement will cause immediate payment transaction termination from bank partner.',
        decision: 'Approve',
        decisionRationale:
          'Critical security compliance requirement with immediate priority before next scheduled release cut.',
      },
    ]
  );

  const [versioningStrategy, setVersioningStrategy] = useState<string>(
    initialData?.versioningStrategy ||
      'Semantic Versioning (SemVer 2.0.0): Format MAJOR.MINOR.PATCH (e.g. v2.4.1). MAJOR increments for breaking API schema changes, MINOR for backwards-compatible features (e.g. new payment method), PATCH for bug fixes and security hotfixes. Git branches: `main` (production), `release/vX.Y` (staging stabilization), and `feat/*` feature branches.'
  );

  const [releasePlan, setReleasePlan] = useState<string>(
    initialData?.releasePlan ||
      'Blue-Green Deployment on AWS ECS. Release cut scheduled for Tuesday 02:00 AM IST. Automated smoke test runs against Green environment prior to switching 100% router traffic from Blue.'
  );

  const [rollbackPlan, setRollbackPlan] = useState<string>(
    initialData?.rollbackPlan ||
      'Immediate automated router DNS switchback to Blue environment if HTTP 5xx error rate exceeds 0.5% or latency exceeds 1.5s during the first 30 minutes of deployment.'
  );

  // Sync state upward
  useEffect(() => {
    onChange({
      changeRequests,
      versioningStrategy,
      releasePlan,
      rollbackPlan,
    });
  }, [changeRequests, versioningStrategy, releasePlan, rollbackPlan]);

  const handleAddCR = () => {
    const newCR: ChangeRequestItem = {
      id: `cr-${Date.now()}`,
      crId: `CR-${changeRequests.length + 101}`,
      requester: '',
      description: '',
      affectedComponents: '',
      impactAssessment: '',
      decision: 'Approve',
      decisionRationale: '',
    };
    setChangeRequests([...changeRequests, newCR]);
    onAction('Created Change Request', { id: newCR.id, crId: newCR.crId });
  };

  const handleUpdateCR = (id: string, field: keyof ChangeRequestItem, value: any) => {
    setChangeRequests(changeRequests.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
    onAction(`Updated Change Request ${field}`, { id, value });
  };

  const handleRemoveCR = (id: string) => {
    setChangeRequests(changeRequests.filter((c) => c.id !== id));
    onAction('Removed Change Request', { id });
  };

  return (
    <div className="space-y-8">
      {/* 1. Change Request Evaluation */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
              <GitCommit className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                1. Change Control Board (CCB) Review & Impact Analysis
              </h3>
              <p className="text-xs text-slate-500">
                Evaluate proposed change requests, evaluate architectural impact, and render formal approval or rejection decisions.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddCR}
            disabled={isReadOnly}
            className="inline-flex items-center space-x-1.5 text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Change Request</span>
          </button>
        </div>

        <div className="space-y-4">
          {changeRequests.map((cr, idx) => (
            <div
              key={cr.id}
              className={`p-4 rounded-xl border transition-all ${
                cr.decision === 'Approve'
                  ? 'bg-emerald-50/30 border-emerald-200'
                  : cr.decision === 'Reject'
                  ? 'bg-rose-50/30 border-rose-200'
                  : 'bg-amber-50/30 border-amber-200'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={cr.crId}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateCR(cr.id, 'crId', e.target.value)}
                    className="w-20 text-xs font-mono font-bold px-2 py-1 bg-white border border-slate-300 rounded"
                  />
                  <input
                    type="text"
                    value={cr.requester}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateCR(cr.id, 'requester', e.target.value)}
                    placeholder="Requester Name/Role"
                    className="w-48 text-xs font-semibold px-2 py-1 bg-white border border-slate-300 rounded"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <select
                    value={cr.decision}
                    disabled={isReadOnly}
                    onChange={(e) => {
                      handleUpdateCR(cr.id, 'decision', e.target.value);
                      onAction('CCB decision rendered', { id: cr.id, decision: e.target.value });
                    }}
                    className={`text-xs font-bold px-2.5 py-1 rounded border ${
                      cr.decision === 'Approve'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : cr.decision === 'Reject'
                        ? 'bg-rose-100 text-rose-800 border-rose-300'
                        : 'bg-amber-100 text-amber-800 border-amber-300'
                    }`}
                  >
                    <option value="Approve">Decision: Approve</option>
                    <option value="Reject">Decision: Reject</option>
                    <option value="Defer">Decision: Defer to Next Release</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleRemoveCR(cr.id)}
                    disabled={isReadOnly || changeRequests.length <= 1}
                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mb-2">
                <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
                  Change Description
                </label>
                <textarea
                  rows={2}
                  value={cr.description}
                  disabled={isReadOnly}
                  onChange={(e) => handleUpdateCR(cr.id, 'description', e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
                    Affected System Components
                  </label>
                  <input
                    type="text"
                    value={cr.affectedComponents}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateCR(cr.id, 'affectedComponents', e.target.value)}
                    className="w-full text-xs px-2.5 py-1 bg-white border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
                    Technical Impact Assessment
                  </label>
                  <input
                    type="text"
                    value={cr.impactAssessment}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateCR(cr.id, 'impactAssessment', e.target.value)}
                    className="w-full text-xs px-2.5 py-1 bg-white border border-slate-300 rounded"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
                  CCB Decision Rationale & Implementation Constraints
                </label>
                <input
                  type="text"
                  value={cr.decisionRationale}
                  disabled={isReadOnly}
                  onChange={(e) => handleUpdateCR(cr.id, 'decisionRationale', e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded font-medium text-slate-800"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Versioning & Release Planning */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center space-x-2 text-indigo-600 mb-2">
            <Tag className="w-5 h-5" />
            <h4 className="text-sm font-semibold text-slate-900">2. Versioning Strategy</h4>
          </div>
          <p className="text-xs text-slate-500 mb-2">
            Define Semantic Versioning (SemVer) and Git branching model.
          </p>
          <textarea
            rows={5}
            value={versioningStrategy}
            disabled={isReadOnly}
            onChange={(e) => setVersioningStrategy(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center space-x-2 text-blue-600 mb-2">
            <RefreshCw className="w-5 h-5" />
            <h4 className="text-sm font-semibold text-slate-900">3. Release Deployment Plan</h4>
          </div>
          <p className="text-xs text-slate-500 mb-2">
            Deployment topology (Blue-Green / Canary) and testing window.
          </p>
          <textarea
            rows={5}
            value={releasePlan}
            disabled={isReadOnly}
            onChange={(e) => setReleasePlan(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center space-x-2 text-rose-600 mb-2">
            <GitCommit className="w-5 h-5" />
            <h4 className="text-sm font-semibold text-slate-900">4. Automated Rollback Plan</h4>
          </div>
          <p className="text-xs text-slate-500 mb-2">
            SLO breach thresholds and automated recovery protocols.
          </p>
          <textarea
            rows={5}
            value={rollbackPlan}
            disabled={isReadOnly}
            onChange={(e) => setRollbackPlan(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-rose-500"
          />
        </div>
      </div>
    </div>
  );
};

