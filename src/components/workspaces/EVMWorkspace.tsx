import React, { useState, useEffect } from 'react';
import { EVMWorkspaceData } from '../../types/workspace';
import { Calculator, AlertTriangle, CheckCircle2, TrendingUp, TrendingDown, HelpCircle } from 'lucide-react';

interface EVMWorkspaceProps {
  initialData?: EVMWorkspaceData;
  onChange: (data: EVMWorkspaceData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

export const EVMWorkspace: React.FC<EVMWorkspaceProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  const [pv, setPv] = useState<number>(initialData?.plannedValuePV || 6000000);
  const [ev, setEv] = useState<number>(initialData?.earnedValueEV || 4800000);
  const [ac, setAc] = useState<number>(initialData?.actualCostAC || 6800000);

  // Student entered calculation answers (optional/verified)
  const [studentCV, setStudentCV] = useState<string>(initialData?.studentCV?.toString() || '');
  const [studentSV, setStudentSV] = useState<string>(initialData?.studentSV?.toString() || '');
  const [studentCPI, setStudentCPI] = useState<string>(initialData?.studentCPI?.toString() || '');
  const [studentSPI, setStudentSPI] = useState<string>(initialData?.studentSPI?.toString() || '');

  const [interpretation, setInterpretation] = useState<string>(
    initialData?.performanceInterpretation || ''
  );
  const [rootCause, setRootCause] = useState<string>(initialData?.rootCauseAnalysis || '');
  const [correctiveActions, setCorrectiveActions] = useState<string>(
    initialData?.recommendedCorrectiveActions || ''
  );

  // Programmatic formulas
  const calcCV = ev - ac;
  const calcSV = ev - pv;
  const calcCPI = ac > 0 ? ev / ac : 0;
  const calcSPI = pv > 0 ? ev / pv : 0;

  let projectStatus: EVMWorkspaceData['projectStatus'] = 'Under Budget & Ahead of Schedule';
  if (calcCV < 0 && calcSV < 0) {
    projectStatus = 'Over Budget & Behind Schedule';
  } else if (calcCV < 0 && calcSV >= 0) {
    projectStatus = 'Over Budget & Ahead of Schedule';
  } else if (calcCV >= 0 && calcSV < 0) {
    projectStatus = 'Under Budget & Behind Schedule';
  } else if (calcCV === 0 && calcSV === 0) {
    projectStatus = 'On Budget & On Schedule';
  }

  // Sync state upward
  useEffect(() => {
    const data: EVMWorkspaceData = {
      plannedValuePV: Number(pv) || 0,
      earnedValueEV: Number(ev) || 0,
      actualCostAC: Number(ac) || 0,
      studentCV: studentCV ? Number(studentCV) : calcCV,
      studentSV: studentSV ? Number(studentSV) : calcSV,
      studentCPI: studentCPI ? Number(studentCPI) : Math.round(calcCPI * 1000) / 1000,
      studentSPI: studentSPI ? Number(studentSPI) : Math.round(calcSPI * 1000) / 1000,
      performanceInterpretation: interpretation,
      projectStatus,
      rootCauseAnalysis: rootCause,
      recommendedCorrectiveActions: correctiveActions,
    };
    onChange(data);
  }, [pv, ev, ac, studentCV, studentSV, studentCPI, studentSPI, interpretation, rootCause, correctiveActions]);

  const handleApplyCalculations = () => {
    setStudentCV(calcCV.toString());
    setStudentSV(calcSV.toString());
    setStudentCPI((Math.round(calcCPI * 1000) / 1000).toString());
    setStudentSPI((Math.round(calcSPI * 1000) / 1000).toString());
    onAction('Computed EVM indices programmatically', {
      CV: calcCV,
      SV: calcSV,
      CPI: Math.round(calcCPI * 1000) / 1000,
      SPI: Math.round(calcSPI * 1000) / 1000,
    });
  };

  return (
    <div className="space-y-8">
      {/* 1. Baseline Financial Inputs */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                1. Project Milestone Baseline Parameters
              </h3>
              <p className="text-xs text-slate-500">
                Extract Planned Value (PV), Earned Value (EV), and Actual Cost (AC) from the scenario.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleApplyCalculations}
            disabled={isReadOnly}
            className="text-xs px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium rounded-lg transition-colors border border-indigo-200"
          >
            Auto-Calculate Formulas
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Planned Value (PV) — ₹
            </label>
            <input
              type="number"
              value={pv}
              disabled={isReadOnly}
              onChange={(e) => {
                setPv(Number(e.target.value));
                onAction('Updated Planned Value (PV)', { pv: e.target.value });
              }}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white"
              placeholder="e.g. 6000000"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Authorized budget planned for work scheduled (₹{pv.toLocaleString('en-IN')})
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Earned Value (EV) — ₹
            </label>
            <input
              type="number"
              value={ev}
              disabled={isReadOnly}
              onChange={(e) => {
                setEv(Number(e.target.value));
                onAction('Updated Earned Value (EV)', { ev: e.target.value });
              }}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white"
              placeholder="e.g. 4800000"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Budgeted value of physically verified work completed (₹{ev.toLocaleString('en-IN')})
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Actual Cost (AC) — ₹
            </label>
            <input
              type="number"
              value={ac}
              disabled={isReadOnly}
              onChange={(e) => {
                setAc(Number(e.target.value));
                onAction('Updated Actual Cost (AC)', { ac: e.target.value });
              }}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white"
              placeholder="e.g. 6800000"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Total expenditure incurred for work performed (₹{ac.toLocaleString('en-IN')})
            </p>
          </div>
        </div>
      </div>

      {/* 2. Programmatic Calculation Engine & Interactive Checks */}
      <div className="bg-slate-900 text-white rounded-xl p-6 shadow-md border border-slate-800">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-base font-semibold text-slate-100 flex items-center space-x-2">
              <span>2. Variance & Performance Index Engine</span>
              <span className="text-xs font-normal px-2.5 py-0.5 rounded-full bg-slate-800 text-cyan-400 border border-slate-700">
                Deterministic Layer 1 Active
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Formulas: CV = EV - AC | SV = EV - PV | CPI = EV / AC | SPI = EV / PV
            </p>
          </div>

          <div
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 ${
              projectStatus === 'Over Budget & Behind Schedule'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
            }`}
          >
            {projectStatus === 'Over Budget & Behind Schedule' ? (
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            )}
            <span>{projectStatus}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* CV */}
          <div className="bg-slate-800/80 p-4 rounded-lg border border-slate-700/60">
            <span className="text-xs text-slate-400 block mb-1">Cost Variance (CV)</span>
            <div className="flex items-baseline space-x-2">
              <span
                className={`text-xl font-bold font-mono ${
                  calcCV < 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                ₹{calcCV.toLocaleString('en-IN')}
              </span>
              {calcCV < 0 ? (
                <TrendingDown className="w-4 h-4 text-rose-400" />
              ) : (
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              )}
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              {calcCV < 0 ? 'Cost Overrun (Over Budget)' : 'Under Budget'}
            </span>
          </div>

          {/* SV */}
          <div className="bg-slate-800/80 p-4 rounded-lg border border-slate-700/60">
            <span className="text-xs text-slate-400 block mb-1">Schedule Variance (SV)</span>
            <div className="flex items-baseline space-x-2">
              <span
                className={`text-xl font-bold font-mono ${
                  calcSV < 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                ₹{calcSV.toLocaleString('en-IN')}
              </span>
              {calcSV < 0 ? (
                <TrendingDown className="w-4 h-4 text-rose-400" />
              ) : (
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              )}
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              {calcSV < 0 ? 'Behind Schedule' : 'Ahead of Schedule'}
            </span>
          </div>

          {/* CPI */}
          <div className="bg-slate-800/80 p-4 rounded-lg border border-slate-700/60">
            <span className="text-xs text-slate-400 block mb-1">Cost Performance Index (CPI)</span>
            <div className="flex items-baseline space-x-2">
              <span
                className={`text-xl font-bold font-mono ${
                  calcCPI < 1 ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {calcCPI.toFixed(3)}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              {calcCPI < 1 ? 'Efficiency < 1.0 (Losing ₹)' : 'Cost Efficient (≥ 1.0)'}
            </span>
          </div>

          {/* SPI */}
          <div className="bg-slate-800/80 p-4 rounded-lg border border-slate-700/60">
            <span className="text-xs text-slate-400 block mb-1">Schedule Performance Index (SPI)</span>
            <div className="flex items-baseline space-x-2">
              <span
                className={`text-xl font-bold font-mono ${
                  calcSPI < 1 ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {calcSPI.toFixed(3)}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              {calcSPI < 1 ? 'Progression < 1.0 (Delayed)' : 'Ahead of Schedule (≥ 1.0)'}
            </span>
          </div>
        </div>

        {/* Student inputs verification */}
        <div className="mt-5 pt-4 border-t border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Your Calculated CV (₹):</label>
            <input
              type="text"
              value={studentCV}
              disabled={isReadOnly}
              onChange={(e) => setStudentCV(e.target.value)}
              placeholder={calcCV.toString()}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-slate-200"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Your Calculated SV (₹):</label>
            <input
              type="text"
              value={studentSV}
              disabled={isReadOnly}
              onChange={(e) => setStudentSV(e.target.value)}
              placeholder={calcSV.toString()}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-slate-200"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Your Calculated CPI:</label>
            <input
              type="text"
              value={studentCPI}
              disabled={isReadOnly}
              onChange={(e) => setStudentCPI(e.target.value)}
              placeholder={calcCPI.toFixed(3)}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-slate-200"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Your Calculated SPI:</label>
            <input
              type="text"
              value={studentSPI}
              disabled={isReadOnly}
              onChange={(e) => setStudentSPI(e.target.value)}
              placeholder={calcSPI.toFixed(3)}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-slate-200"
            />
          </div>
        </div>
      </div>

      {/* 3. Qualitative Engineering & Management Interpretation */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900 mb-1">
            3. Project Performance Interpretation & Management Rationale
          </h3>
          <p className="text-xs text-slate-500">
            Explain what the variance and index figures mean for the executive steering committee.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            A. Interpretation of Performance Indices (CPI & SPI) & Burn Rate
          </label>
          <textarea
            rows={3}
            value={interpretation}
            disabled={isReadOnly}
            onChange={(e) => {
              setInterpretation(e.target.value);
              onAction('Updated EVM Performance Interpretation', { length: e.target.value.length });
            }}
            placeholder="e.g. The project is experiencing severe cost and schedule distress. With CPI = 0.706, the team is delivering only ₹0.71 of earned value for every rupee spent, representing a 29.4% cost inefficiency. With SPI = 0.800, work is progressing at only 80% of the planned velocity..."
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            B. Root Cause Analysis (Technical & Organizational Drivers)
          </label>
          <textarea
            rows={3}
            value={rootCause}
            disabled={isReadOnly}
            onChange={(e) => {
              setRootCause(e.target.value);
              onAction('Updated EVM Root Cause Analysis', { length: e.target.value.length });
            }}
            placeholder="Analyze the underlying drivers: unexpected third-party licensing surcharges, overtime expenditure, lack of automated regression testing causing rework, permit delays..."
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            C. Concrete Corrective Actions (Scope De-scoping, Fast-Tracking, Crashing)
          </label>
          <textarea
            rows={4}
            value={correctiveActions}
            disabled={isReadOnly}
            onChange={(e) => {
              setCorrectiveActions(e.target.value);
              onAction('Formulated EVM Corrective Actions', { length: e.target.value.length });
            }}
            placeholder="1. Fast-track critical path activities by parallelizing database schema migration.&#10;2. Renegotiate non-core ERP feature scope with stakeholders using MoSCoW prioritization.&#10;3. Cap billable vendor overtime and institute weekly EVM progress reviews to prevent further budget leak."
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </div>
  );
};

