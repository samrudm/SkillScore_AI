import React, { useState, useEffect } from 'react';
import {
  RequirementsWorkspaceData,
  StakeholderItem,
  RequirementItem,
  RequirementConflictItem,
} from '../../types/workspace';
import { Users, FileText, Plus, Trash2, AlertCircle, Shield, Check, FileCheck2, X, Eye } from 'lucide-react';

interface RequirementsWorkspaceProps {
  initialData?: RequirementsWorkspaceData;
  onChange: (data: RequirementsWorkspaceData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

export const RequirementsWorkspace: React.FC<RequirementsWorkspaceProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  const [stakeholders, setStakeholders] = useState<StakeholderItem[]>(
    initialData?.stakeholders || [
      {
        id: 'stk-1',
        name: 'Dr. K. Srinivas',
        role: 'Head of Examination Section',
        interest: 'High',
        influence: 'High',
        primaryConcern: 'Zero-downtime, fault-tolerant SEE result publishing and cryptographic grade verification.',
      },
      {
        id: 'stk-2',
        name: 'Prof. Anitha Rao',
        role: 'Academic Dean & Council Chair',
        interest: 'High',
        influence: 'High',
        primaryConcern: 'Strict semester grade lock-in deadlines, tamper-evident audit trails, and NEP 2020 syllabus tracking.',
      },
      {
        id: 'stk-3',
        name: 'Rohan Deshmukh',
        role: 'Student Council Representative',
        interest: 'High',
        influence: 'Medium',
        primaryConcern: 'Mobile-responsive grade viewing, instant PDF fee receipt download, and low data bandwidth consumption.',
      },
    ]
  );

  const [requirements, setRequirements] = useState<RequirementItem[]>(
    initialData?.requirements || [
      {
        id: 'req-1',
        title: 'Tamper-Evident Audit Logging',
        description: 'Every grade modification must create an immutable, timestamped audit entry recording the faculty ID, prior mark, and justification.',
        type: 'Non-Functional',
        category: 'Security & Integrity',
        isAmbiguous: false,
        ambiguityResolution: '',
        priority: 'Must Have',
        justification: 'Crucial for examination integrity, regulatory accreditation, and preventing unauthorized grade tampering.',
      },
      {
        id: 'req-2',
        title: 'High-Concurrency SEE Result Querying',
        description: 'Vague specification: "The system must calculate and publish results quickly under heavy student traffic."',
        type: 'Non-Functional',
        category: 'Performance & Scalability',
        isAmbiguous: true,
        ambiguityResolution: 'The result publishing module shall serve at least 5,000 concurrent active student sessions with 95th-percentile response latency below 1.2 seconds, with 99.95% uptime during the first 72 hours of result announcement.',
        priority: 'Must Have',
        justification: 'Prevents system crash on result day when entire college population queries grades simultaneously.',
      },
      {
        id: 'req-3',
        title: 'Biometric Attendance Synchronization',
        description: 'The portal shall ingest daily biometric punch records from campus RFID turnstiles and compute real-time eligibility percentage.',
        type: 'Functional',
        category: 'Academic Operations',
        isAmbiguous: false,
        ambiguityResolution: '',
        priority: 'Should Have',
        justification: 'Automates attendance calculation for exam eligibility, though manual entry remains an acceptable fallback.',
      },
      {
        id: 'req-4',
        title: 'Digital Fee Receipt & Hall Ticket Generation',
        description: 'Students shall be able to download cryptographically signed hall tickets and payment receipts in PDF format.',
        type: 'Functional',
        category: 'Student Services',
        isAmbiguous: false,
        ambiguityResolution: '',
        priority: 'Should Have',
        justification: 'Improves student administrative convenience and eliminates long queuing at the accounts desk.',
      },
    ]
  );

  const [conflicts, setConflicts] = useState<RequirementConflictItem[]>(
    initialData?.conflicts || [
      {
        id: 'cnf-1',
        reqAId: 'req-2',
        reqBId: 'req-3',
        conflictDescription:
          'Real-time continuous biometric RFID streaming ingestion vs High-concurrency zero-downtime result portal responsiveness.',
        resolutionStrategy:
          'Decouple biometric ingestion into an asynchronous batch buffer processed in off-peak hours (midnight) with read-only cached replicas during result announcement week.',
      },
    ]
  );

  const [architecturalDecisions, setArchitecturalDecisions] = useState<string>(
    initialData?.architecturalDecisions ||
      'Due to strict 5,000 concurrent session requirements and zero-downtime constraints on result days, we recommend a read-replica database cluster and CDN caching for static assets. Grade write operations are decoupled via an asynchronous message queue.'
  );

  const [showSRSModal, setShowSRSModal] = useState<boolean>(false);

  // Sync state upward
  useEffect(() => {
    onChange({
      stakeholders,
      requirements,
      conflicts,
      architecturalDecisions,
    });
  }, [stakeholders, requirements, conflicts, architecturalDecisions]);

  // Stakeholder handlers
  const handleAddStakeholder = () => {
    const newStk: StakeholderItem = {
      id: `stk-${Date.now()}`,
      name: '',
      role: '',
      interest: 'Medium',
      influence: 'Medium',
      primaryConcern: '',
    };
    setStakeholders([...stakeholders, newStk]);
    onAction('Added stakeholder to roster', { id: newStk.id });
  };

  const handleUpdateStakeholder = (id: string, field: keyof StakeholderItem, value: any) => {
    setStakeholders(
      stakeholders.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
    onAction(`Updated stakeholder ${field}`, { id, value });
  };

  const handleRemoveStakeholder = (id: string) => {
    setStakeholders(stakeholders.filter((s) => s.id !== id));
    onAction('Removed stakeholder', { id });
  };

  // Requirement handlers
  const handleAddRequirement = () => {
    const newReq: RequirementItem = {
      id: `req-${Date.now()}`,
      title: '',
      description: '',
      type: 'Functional',
      category: 'Core Workflow',
      isAmbiguous: false,
      ambiguityResolution: '',
      priority: 'Should Have',
      justification: '',
    };
    setRequirements([...requirements, newReq]);
    onAction('Added requirement item', { id: newReq.id });
  };

  const handleUpdateRequirement = (id: string, field: keyof RequirementItem, value: any) => {
    setRequirements(
      requirements.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
    onAction(`Updated requirement ${field}`, { id, value });
  };

  const handleRemoveRequirement = (id: string) => {
    setRequirements(requirements.filter((r) => r.id !== id));
    onAction('Removed requirement', { id });
  };

  const handleAddConflict = () => {
    const newCnf: RequirementConflictItem = {
      id: `cnf-${Date.now()}`,
      reqAId: requirements[0]?.id || '',
      reqBId: requirements[1]?.id || '',
      conflictDescription: 'Describe the technical, operational, or resource trade-off...',
      resolutionStrategy: 'Synthesize an engineering compromise or architectural decoupling...',
    };
    setConflicts([...conflicts, newCnf]);
    onAction('Identified Requirement Conflict', { id: newCnf.id });
  };

  const handleUpdateConflict = (id: string, field: keyof RequirementConflictItem, value: any) => {
    setConflicts(conflicts.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const handleRemoveConflict = (id: string) => {
    setConflicts(conflicts.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* 1. Stakeholder Analysis Matrix */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                1. Stakeholder Identification & Influence Mapping
              </h3>
              <p className="text-xs text-slate-500">
                Identify key institutional actors, their organizational stake, influence, and primary concerns.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddStakeholder}
            disabled={isReadOnly}
            className="inline-flex items-center space-x-1.5 text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Stakeholder</span>
          </button>
        </div>

        <div className="space-y-3">
          {stakeholders.map((s, idx) => (
            <div
              key={s.id}
              className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-colors"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                <div className="md:col-span-3">
                  <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
                    Stakeholder #{idx + 1}
                  </label>
                  <input
                    type="text"
                    value={s.name}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateStakeholder(s.id, 'name', e.target.value)}
                    placeholder="e.g. Dr. K. Srinivas"
                    className="w-full text-xs font-medium px-2.5 py-1.5 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
                    Institutional Role
                  </label>
                  <input
                    type="text"
                    value={s.role}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateStakeholder(s.id, 'role', e.target.value)}
                    placeholder="e.g. Head of Examinations"
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
                    Influence / Interest
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={s.influence}
                      disabled={isReadOnly}
                      onChange={(e) => handleUpdateStakeholder(s.id, 'influence', e.target.value)}
                      className="text-xs px-1.5 py-1.5 bg-white border border-slate-300 rounded"
                    >
                      <option value="High">Inf: High</option>
                      <option value="Medium">Inf: Med</option>
                      <option value="Low">Inf: Low</option>
                    </select>
                    <select
                      value={s.interest}
                      disabled={isReadOnly}
                      onChange={(e) => handleUpdateStakeholder(s.id, 'interest', e.target.value)}
                      className="text-xs px-1.5 py-1.5 bg-white border border-slate-300 rounded"
                    >
                      <option value="High">Int: High</option>
                      <option value="Medium">Int: Med</option>
                      <option value="Low">Int: Low</option>
                    </select>
                  </div>
                </div>

                <div className="md:col-span-3">
                  <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
                    Primary Operational Concern
                  </label>
                  <input
                    type="text"
                    value={s.primaryConcern}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateStakeholder(s.id, 'primaryConcern', e.target.value)}
                    placeholder="e.g. Zero downtime on result day"
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-1 flex justify-end pt-5">
                  <button
                    type="button"
                    onClick={() => handleRemoveStakeholder(s.id)}
                    disabled={isReadOnly || stakeholders.length <= 1}
                    className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors disabled:opacity-30"
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Requirements Catalog & Disambiguation Engine */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                2. Requirements Catalog, Disambiguation & MoSCoW Prioritization
              </h3>
              <p className="text-xs text-slate-500">
                Differentiate functional vs non-functional requirements, convert vague specs into testable metrics, and assign priorities.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setShowSRSModal(true)}
              className="inline-flex items-center space-x-1.5 text-xs px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors border border-slate-200"
            >
              <Eye className="w-4 h-4 text-blue-600" />
              <span>Preview Compiled SRS</span>
            </button>

            <button
              type="button"
              onClick={handleAddRequirement}
              disabled={isReadOnly}
              className="inline-flex items-center space-x-1.5 text-xs px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Requirement</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {requirements.map((req, idx) => (
            <div
              key={req.id}
              className={`p-4 rounded-xl border transition-all ${
                req.isAmbiguous
                  ? 'bg-amber-50/40 border-amber-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                    REQ-{idx + 1}
                  </span>
                  <input
                    type="text"
                    value={req.title}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateRequirement(req.id, 'title', e.target.value)}
                    placeholder="Requirement Title"
                    className="text-xs font-semibold px-2 py-1 bg-white border border-slate-300 rounded w-64"
                  />
                  {req.isAmbiguous && (
                    <span className="inline-flex items-center space-x-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                      <AlertCircle className="w-3 h-3 text-amber-600" />
                      <span>Ambiguous Clause Detected</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  {/* Type */}
                  <select
                    value={req.type}
                    disabled={isReadOnly}
                    onChange={(e) => {
                      handleUpdateRequirement(req.id, 'type', e.target.value);
                      onAction('Classified requirement type', { id: req.id, type: e.target.value });
                    }}
                    className={`text-xs font-semibold px-2.5 py-1 rounded border ${
                      req.type === 'Functional'
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-purple-50 text-purple-700 border-purple-200'
                    }`}
                  >
                    <option value="Functional">Functional (Behavior)</option>
                    <option value="Non-Functional">Non-Functional (Quality SLA)</option>
                  </select>

                  {/* Priority (MoSCoW) */}
                  <select
                    value={req.priority}
                    disabled={isReadOnly}
                    onChange={(e) => {
                      handleUpdateRequirement(req.id, 'priority', e.target.value);
                      onAction('Changed requirement priority', { id: req.id, priority: e.target.value });
                    }}
                    className={`text-xs font-bold px-2.5 py-1 rounded border ${
                      req.priority === 'Must Have'
                        ? 'bg-rose-50 text-rose-700 border-rose-300'
                        : req.priority === 'Should Have'
                        ? 'bg-amber-50 text-amber-700 border-amber-300'
                        : 'bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                  >
                    <option value="Must Have">Must Have (Critical)</option>
                    <option value="Should Have">Should Have (High)</option>
                    <option value="Could Have">Could Have (Desirable)</option>
                    <option value="Won't Have">Won't Have (Defer)</option>
                  </select>

                  {/* Ambiguity Toggle */}
                  <label className="flex items-center space-x-1.5 text-xs text-slate-600 cursor-pointer ml-2">
                    <input
                      type="checkbox"
                      checked={req.isAmbiguous}
                      disabled={isReadOnly}
                      onChange={(e) =>
                        handleUpdateRequirement(req.id, 'isAmbiguous', e.target.checked)
                      }
                      className="rounded text-amber-600 focus:ring-amber-500"
                    />
                    <span className="text-[11px]">Flag as Ambiguous</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => handleRemoveRequirement(req.id)}
                    disabled={isReadOnly || requirements.length <= 1}
                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors disabled:opacity-30 ml-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Requirement Description */}
              <div className="mb-2">
                <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
                  Specification Statement
                </label>
                <textarea
                  rows={2}
                  value={req.description}
                  disabled={isReadOnly}
                  onChange={(e) => handleUpdateRequirement(req.id, 'description', e.target.value)}
                  placeholder="The system shall..."
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Disambiguation rewrite field if flagged */}
              {req.isAmbiguous && (
                <div className="mb-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <label className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block mb-1 flex items-center space-x-1">
                    <Shield className="w-3.5 h-3.5 text-amber-700" />
                    <span>Disambiguated & Verifiable Specification (IEEE 830 Metric SLA)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={req.ambiguityResolution}
                    disabled={isReadOnly}
                    onChange={(e) =>
                      handleUpdateRequirement(req.id, 'ambiguityResolution', e.target.value)
                    }
                    placeholder="Rewrite with quantitative thresholds (e.g. latency < 1.2s at 5000 concurrent sessions, 99.95% uptime)..."
                    className="w-full text-xs px-3 py-2 bg-white border border-amber-300 rounded focus:ring-1 focus:ring-amber-500 text-slate-900"
                  />
                </div>
              )}

              {/* Engineering Justification */}
              <div>
                <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
                  MoSCoW Priority Justification & Architectural Impact
                </label>
                <input
                  type="text"
                  value={req.justification}
                  disabled={isReadOnly}
                  onChange={(e) => handleUpdateRequirement(req.id, 'justification', e.target.value)}
                  placeholder="Explain why this requirement receives this priority rank..."
                  className="w-full text-xs px-3 py-1.5 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 text-slate-800"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Requirement Conflict Identification & Resolution Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                3. Requirement Conflict Identification & Engineering Trade-offs
              </h3>
              <p className="text-xs text-slate-500">
                Identify mutually competing functional or non-functional demands and synthesize architectural compromises.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddConflict}
            disabled={isReadOnly}
            className="inline-flex items-center space-x-1.5 text-xs px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Identify Conflict</span>
          </button>
        </div>

        <div className="space-y-4">
          {conflicts.map((cnf, idx) => (
            <div
              key={cnf.id}
              className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 hover:border-amber-300 transition-colors space-y-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-900 uppercase tracking-wider text-[11px]">
                  Conflict #{idx + 1}
                </span>

                <button
                  type="button"
                  onClick={() => handleRemoveConflict(cnf.id)}
                  disabled={isReadOnly}
                  className="text-slate-400 hover:text-rose-600 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                    Competing Requirement Statement
                  </label>
                  <textarea
                    rows={2}
                    value={cnf.conflictDescription}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateConflict(cnf.id, 'conflictDescription', e.target.value)}
                    placeholder="Describe how requirements pull in opposite directions..."
                    className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                    Engineered Trade-off & Resolution Strategy
                  </label>
                  <textarea
                    rows={2}
                    value={cnf.resolutionStrategy}
                    disabled={isReadOnly}
                    onChange={(e) => handleUpdateConflict(cnf.id, 'resolutionStrategy', e.target.value)}
                    placeholder="e.g. Asynchronous buffering, tiered access levels, edge caching..."
                    className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Architectural Impact & Trade-off Notes */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 mb-1">
          4. Architectural Trade-offs & Non-Functional Design Justification
        </h3>
        <p className="text-xs text-slate-500 mb-3">
          Synthesize how high-priority non-functional requirements (security, availability, throughput) influence software architectural topology.
        </p>
        <textarea
          rows={3}
          value={architecturalDecisions}
          disabled={isReadOnly}
          onChange={(e) => {
            setArchitecturalDecisions(e.target.value);
            onAction('Updated Architectural Justification', { length: e.target.value.length });
          }}
          placeholder="Explain architectural patterns (e.g. read replicas, caching, token auth, async queues) chosen to satisfy the requirements..."
          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Live SRS Modal Preview */}
      {showSRSModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full p-6 sm:p-7 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-5">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Compiled Software Requirements Specification (IEEE 830 Draft)
                  </h3>
                  <span className="text-xs text-slate-500 font-mono">
                    SRS Version 1.0 • College Student Management System
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSRSModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-700">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-900 block mb-1">1. Scope & Primary Stakeholders</span>
                <p className="text-slate-600 leading-relaxed">
                  System designed for P.E.S. College of Engineering. Key actors: {stakeholders.map((s) => `${s.name} (${s.role})`).join('; ')}.
                </p>
              </div>

              <div>
                <span className="font-bold text-slate-900 block mb-2">2. Functional Requirements</span>
                <table className="w-full text-left border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-100 text-[10px] uppercase font-bold text-slate-600">
                    <tr>
                      <th className="p-2">ID</th>
                      <th className="p-2">Title</th>
                      <th className="p-2">Priority</th>
                      <th className="p-2">Category</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono text-[11px]">
                    {requirements
                      .filter((r) => r.type === 'Functional')
                      .map((r, i) => (
                        <tr key={r.id}>
                          <td className="p-2 font-bold text-blue-600">FR-{i + 1}</td>
                          <td className="p-2 font-sans font-medium text-slate-800">{r.title}</td>
                          <td className="p-2">{r.priority}</td>
                          <td className="p-2 text-slate-500">{r.category}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              <div>
                <span className="font-bold text-slate-900 block mb-2">3. Non-Functional Requirements & SLA Metrics</span>
                <table className="w-full text-left border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-100 text-[10px] uppercase font-bold text-slate-600">
                    <tr>
                      <th className="p-2">ID</th>
                      <th className="p-2">Title</th>
                      <th className="p-2">Metric SLA / Resolution</th>
                      <th className="p-2">Priority</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono text-[11px]">
                    {requirements
                      .filter((r) => r.type === 'Non-Functional')
                      .map((r, i) => (
                        <tr key={r.id}>
                          <td className="p-2 font-bold text-purple-600">NFR-{i + 1}</td>
                          <td className="p-2 font-sans font-medium text-slate-800">{r.title}</td>
                          <td className="p-2 font-sans text-slate-600 text-[11px]">
                            {r.ambiguityResolution || r.description}
                          </td>
                          <td className="p-2">{r.priority}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowSRSModal(false)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

