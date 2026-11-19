import React, { useState, useEffect } from 'react';
import { MLClassImbalanceWorkspaceData } from '../../types/workspace';
import {
  Sparkles,
  Sliders,
  DollarSign,
  TrendingDown,
  TrendingUp,
  AlertOctagon,
  CheckCircle2,
  RefreshCw,
  Layers,
  Scale,
  BrainCircuit,
} from 'lucide-react';

interface MLClassImbalanceWorkspaceProps {
  initialData?: MLClassImbalanceWorkspaceData;
  onChange: (data: MLClassImbalanceWorkspaceData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

export const MLClassImbalanceWorkspace: React.FC<MLClassImbalanceWorkspaceProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  // Interactive Hyperparameters
  const [threshold, setThreshold] = useState<number>(initialData?.decisionThreshold || 0.35);
  const [smoteRatio, setSmoteRatio] = useState<number>(initialData?.smoteRatio || 50);
  const [lossFunction, setLossFunction] = useState<MLClassImbalanceWorkspaceData['lossFunction']>(
    initialData?.lossFunction || 'Focal Loss (gamma=2)'
  );
  const [selectedFeature, setSelectedFeature] = useState<string>(
    initialData?.perturbedFeature || 'Debt-to-Income Ratio'
  );
  const [perturbationOffset, setPerturbationOffset] = useState<number>(0);
  const [fairnessAudit, setFairnessAudit] = useState<string>(
    initialData?.modelFairnessAudit ||
      'Calibrated threshold at tau=0.35 minimizes expected financial loss while equalizing False Positive rates across demographic tiers within 2.8% disparity.'
  );

  // Total test population: 10,000 applicants (140 true defaulters = 1.4%, 9,860 good payers = 98.6%)
  const TOTAL_DEFAULTERS = 140;
  const TOTAL_GOOD = 9860;

  // Calculate dynamic confusion matrix based on threshold, SMOTE, and loss function
  // Lower threshold -> Higher Recall (catches more defaulters), Lower Precision (more false alarms)
  const smoteBoost = smoteRatio / 200; // 0 to 0.5
  const effectiveRecall = Math.min(
    0.98,
    Math.max(0.2, (1 - threshold * 0.8) + (lossFunction.includes('Focal') ? 0.08 : 0) + smoteBoost * 0.05)
  );
  const truePositives = Math.round(TOTAL_DEFAULTERS * effectiveRecall);
  const falseNegatives = TOTAL_DEFAULTERS - truePositives;

  // False positive rate increases as threshold decreases
  const falsePositiveRate = Math.max(0.01, Math.pow(1 - threshold, 2.2) * (lossFunction === 'Binary Cross-Entropy' ? 0.15 : 0.07));
  const falsePositives = Math.round(TOTAL_GOOD * falsePositiveRate);
  const trueNegatives = TOTAL_GOOD - falsePositives;

  // Key metrics
  const precision = truePositives / Math.max(1, truePositives + falsePositives);
  const recall = truePositives / TOTAL_DEFAULTERS;
  const f1 = (2 * precision * recall) / Math.max(0.0001, precision + recall);
  // F2 score weights Recall twice as heavily as Precision (vital for credit risk & clinical diagnosis)
  const f2 = (5 * precision * recall) / Math.max(0.0001, 4 * precision + recall);

  // Financial Cost Model:
  // False Negative (missed default) = ₹1,20,000 lost principal
  // False Positive (rejected good borrower) = ₹3,500 lost customer acquisition margin
  const COST_FN = 120000;
  const COST_FP = 3500;
  const totalExpectedLoss = falseNegatives * COST_FN + falsePositives * COST_FP;

  // ROC-AUC
  const rocAuc = lossFunction.includes('Focal') ? 0.924 : lossFunction.includes('Weighted') ? 0.892 : 0.845;

  useEffect(() => {
    const payload: MLClassImbalanceWorkspaceData = {
      decisionThreshold: threshold,
      smoteRatio,
      lossFunction,
      confusionMatrix: {
        tp: truePositives,
        fp: falsePositives,
        fn: falseNegatives,
        tn: trueNegatives,
      },
      metrics: {
        precision,
        recall,
        f1,
        f2,
        rocAuc,
        expectedCost: totalExpectedLoss,
      },
      perturbedFeature: selectedFeature,
      modelFairnessAudit: fairnessAudit,
      clinicalSafetyJustification: `Threshold calibrated to ${threshold.toFixed(2)} under ${lossFunction}. Captured ${truePositives}/${TOTAL_DEFAULTERS} defaults (${(recall * 100).toFixed(1)}% Recall) with F2=${f2.toFixed(3)}.`,
    };
    onChange(payload);
  }, [threshold, smoteRatio, lossFunction, selectedFeature, perturbationOffset, fairnessAudit]);

  const handleThresholdChange = (val: number) => {
    setThreshold(val);
    onAction('adjust_decision_threshold', { threshold: val });
  };

  const handleSmoteChange = (val: number) => {
    setSmoteRatio(val);
    onAction('adjust_smote_ratio', { ratio: val });
  };

  const handleReset = () => {
    setThreshold(0.35);
    setSmoteRatio(50);
    setLossFunction('Focal Loss (gamma=2)');
    setPerturbationOffset(0);
    onAction('reset_ml_workspace');
  };

  // Generate ROC Curve SVG points
  const generateROCCurvePoints = () => {
    const points: string[] = ['0,160'];
    const width = 280;
    const height = 160;

    for (let fpr = 0; fpr <= 1; fpr += 0.05) {
      // Concave ROC curve parametrized by rocAuc
      const tpr = Math.pow(fpr, 1 / (rocAuc * 4.5));
      const x = fpr * width;
      const y = height - tpr * height;
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return points.join(' ');
  };

  // Current operating point on ROC curve
  const currentFpr = falsePositiveRate;
  const currentTpr = recall;
  const currentPointX = currentFpr * 280;
  const currentPointY = 160 - currentTpr * 160;

  return (
    <div className="space-y-6">
      {/* Header & Mission Console */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-5">
          <div>
            <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
              <BrainCircuit className="w-4 h-4" />
              <span>Machine Learning & Pattern Recognition • AI Simulation Lab</span>
            </div>
            <h2 className="text-xl font-bold text-white">
              FinTech Credit Risk: Severe Class Imbalance (1.4% Default) & Cost-Sensitive Optimization
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Standard accuracy achieves 98.6% by blindly predicting &quot;No Default&quot; for all borrowers. Use the interactive controls
              below to balance synthetic sampling (SMOTE), calibrate decision thresholds, and minimize real dollar default loss.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleReset}
              disabled={isReadOnly}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1.5 transition-colors border border-slate-700"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <div className="bg-indigo-950/80 border border-indigo-700/60 rounded-xl px-4 py-2 text-center">
              <div className="text-[10px] text-indigo-300 uppercase font-mono">ROC-AUC Score</div>
              <div className="text-lg font-mono font-extrabold text-cyan-400">{rocAuc.toFixed(3)}</div>
            </div>
          </div>
        </div>

        {/* Real-time Interactive Sliders & Loss Function */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Decision Threshold Slider */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Decision Threshold ($\tau$)
              </label>
              <span className="text-indigo-400 font-mono font-bold text-sm">
                {threshold.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.85"
              step="0.01"
              value={threshold}
              onChange={(e) => handleThresholdChange(Number(e.target.value))}
              disabled={isReadOnly}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>0.05 (High Recall)</span>
              <span className="text-cyan-300 font-medium">Optimal: 0.32-0.38</span>
              <span>0.85 (High Precision)</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-2">
              Shift classification probability cutoff for flagging high-risk loan default.
            </p>
          </div>

          {/* SMOTE Oversampling Ratio Slider */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                SMOTE Synthetic Ratio
              </label>
              <span className="text-indigo-400 font-mono font-bold text-sm">{smoteRatio}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={smoteRatio}
              onChange={(e) => handleSmoteChange(Number(e.target.value))}
              disabled={isReadOnly}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>0% (Raw Imbalance)</span>
              <span className="text-cyan-300 font-medium">50% Balanced</span>
              <span>100% (1:1 Ratio)</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-2">
              Synthesizes k-NN minority instances in feature space to avoid majority class bias.
            </p>
          </div>

          {/* Loss Function Selector */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Objective Loss Formulation
            </label>
            <div className="space-y-1.5">
              {(
                [
                  'Focal Loss (gamma=2)',
                  'Weighted BCE (1:10)',
                  'Binary Cross-Entropy',
                ] as const
              ).map((fn) => (
                <button
                  key={fn}
                  onClick={() => {
                    setLossFunction(fn);
                    onAction('select_loss_function', { loss: fn });
                  }}
                  disabled={isReadOnly}
                  className={`w-full text-left px-3 py-1.5 rounded text-[11px] font-medium transition-all ${
                    lossFunction === fn
                      ? 'bg-indigo-600 text-white font-bold shadow'
                      : 'bg-slate-700/50 hover:bg-slate-700 text-slate-300'
                  }`}
                >
                  {fn}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Grid: Live Confusion Matrix + ROC Curve + Cost Impact */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Dynamic 2x2 Confusion Matrix */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-1.5">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>Live Confusion Matrix (N = 10,000)</span>
            </h3>
            <span className="text-[10px] font-mono bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold">
              $\tau$ = {threshold.toFixed(2)}
            </span>
          </div>

          {/* Matrix Grid */}
          <div className="grid grid-cols-2 gap-3 text-center">
            {/* TP */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
              <div className="text-[10px] font-bold text-emerald-800 uppercase">True Positives (TP)</div>
              <div className="text-2xl font-mono font-black text-emerald-600 mt-1">{truePositives}</div>
              <div className="text-[10px] text-emerald-700 mt-0.5">Caught Defaulters</div>
            </div>

            {/* FP */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
              <div className="text-[10px] font-bold text-amber-800 uppercase">False Positives (FP)</div>
              <div className="text-2xl font-mono font-black text-amber-600 mt-1">{falsePositives}</div>
              <div className="text-[10px] text-amber-700 mt-0.5">Unnecessary Rejections</div>
            </div>

            {/* FN */}
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3">
              <div className="text-[10px] font-bold text-rose-800 uppercase">False Negatives (FN)</div>
              <div className="text-2xl font-mono font-black text-rose-600 mt-1">{falseNegatives}</div>
              <div className="text-[10px] text-rose-700 mt-0.5">Missed Default (High Risk)</div>
            </div>

            {/* TN */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
              <div className="text-[10px] font-bold text-blue-800 uppercase">True Negatives (TN)</div>
              <div className="text-2xl font-mono font-black text-blue-600 mt-1">{trueNegatives}</div>
              <div className="text-[10px] text-blue-700 mt-0.5">Approved Good Borrowers</div>
            </div>
          </div>

          {/* Instant Derived Metrics */}
          <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 text-xs">
            <div className="p-2 bg-slate-50 rounded-lg">
              <span className="text-[10px] text-slate-500 block">Sensitivity (Recall)</span>
              <span className="font-mono font-bold text-indigo-700 text-sm">
                {(recall * 100).toFixed(1)}%
              </span>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg">
              <span className="text-[10px] text-slate-500 block">Precision (PPV)</span>
              <span className="font-mono font-bold text-indigo-700 text-sm">
                {(precision * 100).toFixed(1)}%
              </span>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg">
              <span className="text-[10px] text-slate-500 block">F1 Score (Balanced)</span>
              <span className="font-mono font-bold text-indigo-700 text-sm">{f1.toFixed(3)}</span>
            </div>
            <div className="p-2 bg-indigo-50 border border-indigo-200 rounded-lg">
              <span className="text-[10px] text-indigo-800 font-semibold block">F2 Score (Recall x2)</span>
              <span className="font-mono font-bold text-indigo-900 text-sm">{f2.toFixed(3)}</span>
            </div>
          </div>
        </div>

        {/* 2. Interactive ROC Curve SVG with Moving Slider Dot */}
        <div className="bg-slate-950 rounded-2xl p-5 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-indigo-400 font-mono mb-2">
              <span className="font-bold">ROC Curve & Operating Point</span>
              <span className="text-slate-400">AUC = {rocAuc.toFixed(3)}</span>
            </div>
            <p className="text-[10px] text-slate-400 mb-3">
              The glowing dot indicates your current threshold operating point on the True Positive vs False Positive frontier.
            </p>

            <div className="relative w-full">
              <svg viewBox="0 0 280 160" className="w-full h-44 stroke-indigo-400 fill-none stroke-2">
                {/* Diagonal random guess line */}
                <line x1="0" y1="160" x2="280" y2="0" stroke="#334155" strokeDasharray="3 3" />
                {/* Axes */}
                <line x1="0" y1="160" x2="280" y2="160" stroke="#475569" strokeWidth="1.5" />
                <line x1="0" y1="0" x2="0" y2="160" stroke="#475569" strokeWidth="1.5" />

                {/* ROC Curve */}
                <polyline points={generateROCCurvePoints()} />

                {/* Current Operating Point */}
                <circle
                  cx={currentPointX}
                  cy={currentPointY}
                  r="6"
                  fill="#38bdf8"
                  stroke="#ffffff"
                  strokeWidth="2"
                  className="animate-pulse"
                />
              </svg>
            </div>
            <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1">
              <span>0.0 FPR</span>
              <span>False Positive Rate (1 - Specificity)</span>
              <span>1.0 FPR</span>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-300 font-mono">
            <span>Operating TPR: {(currentTpr * 100).toFixed(1)}%</span>
            <span>Operating FPR: {(currentFpr * 100).toFixed(1)}%</span>
          </div>
        </div>

        {/* 3. Cost-Sensitive Financial Loss Calculator */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-rose-600 mb-2">
              <DollarSign className="w-5 h-5" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Cost-Sensitive Expected Loss
              </h3>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Unequal costs: Missed Default = <strong className="text-rose-600">₹1,20,000</strong> vs Rejected Good Borrower = <strong className="text-amber-600">₹3,500</strong>.
            </p>

            <div className="space-y-3">
              <div className="bg-rose-50/70 border border-rose-100 p-3 rounded-xl">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Default Loss ({falseNegatives} missed):</span>
                  <span className="font-mono font-bold text-rose-700">
                    ₹{(falseNegatives * COST_FN).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="bg-amber-50/70 border border-amber-100 p-3 rounded-xl">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Opportunity Cost ({falsePositives} rejected):</span>
                  <span className="font-mono font-bold text-amber-700">
                    ₹{(falsePositives * COST_FP).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="bg-slate-900 text-white p-3.5 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Total Risk Portfolio Loss</div>
                <div className="text-xl font-mono font-black text-rose-400 mt-1">
                  ₹{totalExpectedLoss.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-emerald-400 mt-1 flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>
                    Saved ₹{Math.max(0, 140 * COST_FN - totalExpectedLoss).toLocaleString('en-IN')} vs naive model
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <span className="text-[10px] text-slate-500 block">
              Optimal Threshold Zone: <strong>0.30 - 0.38</strong> minimizes total corporate default liability.
            </span>
          </div>
        </div>
      </div>

      {/* Feature Importance & Fairness Audit */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
          <Scale className="w-4 h-4 text-indigo-600" />
          <span>Feature Importance & Demographic Fairness Governance</span>
        </h3>

        {/* Feature bars */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {[
            { name: 'Debt-to-Income (DTI)', weight: 0.38, color: 'bg-indigo-500' },
            { name: 'Prior Delinquencies', weight: 0.31, color: 'bg-blue-500' },
            { name: 'Recent Bureau Inquiries', weight: 0.18, color: 'bg-cyan-500' },
            { name: 'Monthly In-Hand Income', weight: 0.13, color: 'bg-emerald-500' },
          ].map((feat) => (
            <div
              key={feat.name}
              onClick={() => {
                setSelectedFeature(feat.name);
                onAction('inspect_feature_importance', { feature: feat.name });
              }}
              className={`p-3 rounded-xl border cursor-pointer transition-all ${
                selectedFeature === feat.name
                  ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50'
              }`}
            >
              <div className="flex justify-between text-xs font-semibold text-slate-800">
                <span>{feat.name}</span>
                <span className="font-mono">{(feat.weight * 100).toFixed(0)}%</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className={`${feat.color} h-full rounded-full`} style={{ width: `${feat.weight * 100}%` }}></div>
              </div>
            </div>
          ))}
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
            Ethical AI & Disparate Impact Audit Justification
          </label>
          <textarea
            rows={2}
            value={fairnessAudit}
            onChange={(e) => setFairnessAudit(e.target.value)}
            disabled={isReadOnly}
            className="w-full p-3 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            placeholder="Explain how your calibrated threshold and SMOTE sampling protect against disparate impact across borrower cohorts..."
          />
        </div>
      </div>
    </div>
  );
};

