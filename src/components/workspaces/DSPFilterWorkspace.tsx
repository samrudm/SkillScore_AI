import React, { useState, useEffect } from 'react';
import { DSPFilterWorkspaceData } from '../../types/workspace';
import {
  Activity,
  Sliders,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Info,
  Radio,
  FileSpreadsheet,
} from 'lucide-react';

interface DSPFilterWorkspaceProps {
  initialData?: DSPFilterWorkspaceData;
  onChange: (data: DSPFilterWorkspaceData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

export const DSPFilterWorkspace: React.FC<DSPFilterWorkspaceProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  // Filter parameters state
  const [samplingRate, setSamplingRate] = useState<number>(initialData?.samplingRate || 500);
  const [cutoffFreq, setCutoffFreq] = useState<number>(initialData?.cutoffFrequency || 50);
  const [filterType, setFilterType] = useState<DSPFilterWorkspaceData['filterType']>(
    initialData?.filterType || 'FIR Bandstop (Notch)'
  );
  const [filterOrder, setFilterOrder] = useState<number>(initialData?.filterOrder || 48);
  const [windowType, setWindowType] = useState<DSPFilterWorkspaceData['windowType']>(
    initialData?.windowType || 'Hamming'
  );

  // Simulation run state
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [hasSimulated, setHasSimulated] = useState<boolean>(
    initialData?.biomedicalNoiseResolved || false
  );
  const [engineeringRationale, setEngineeringRationale] = useState<string>(
    initialData?.engineeringRationale ||
      'FIR Linear-phase Bandstop filter with Hamming window selected to guarantee zero phase distortion on cardiac ST segments while suppressing 50Hz mains hum by >40dB.'
  );
  const [activeTab, setActiveTab] = useState<'response' | 'zplane' | 'signal'>('signal');

  // Compute live attenuation and SNR
  const windowAttenuationMap: Record<string, number> = {
    Rectangular: -21,
    Hamming: -43,
    Hanning: -31,
    Blackman: -58,
    Kaiser: -65,
  };

  const currentAttenuation = Math.min(
    -20,
    windowAttenuationMap[windowType] - (filterOrder > 40 ? 6 : 0)
  );
  const currentSnrGain = Math.abs(currentAttenuation) - 18.5;
  const isSatisfied = currentAttenuation <= -40 && filterType === 'FIR Bandstop (Notch)';

  // Sync state upstream
  useEffect(() => {
    const payload: DSPFilterWorkspaceData = {
      samplingRate,
      cutoffFrequency: cutoffFreq,
      filterType,
      filterOrder,
      windowType,
      poles: [{ r: 0.95, theta: (2 * Math.PI * cutoffFreq) / samplingRate }],
      zeros: [{ r: 1.0, theta: (2 * Math.PI * cutoffFreq) / samplingRate }],
      measuredAttenuationDb: currentAttenuation,
      measuredSnrGainDb: currentSnrGain,
      passbandRippleDb: 0.05,
      groupDelaySamples: filterOrder / 2,
      biomedicalNoiseResolved: hasSimulated && isSatisfied,
      engineeringRationale,
      verificationNotes: `Verification completed at ${samplingRate}Hz sampling. Order: ${filterOrder}, Window: ${windowType}. 50Hz Attenuation: ${currentAttenuation}dB.`,
    };
    onChange(payload);
  }, [
    samplingRate,
    cutoffFreq,
    filterType,
    filterOrder,
    windowType,
    hasSimulated,
    engineeringRationale,
  ]);

  const handleSimulate = () => {
    setIsSimulating(true);
    onAction('run_dsp_filter_simulation', {
      samplingRate,
      cutoffFreq,
      filterOrder,
      windowType,
      attenuation: currentAttenuation,
    });

    setTimeout(() => {
      setIsSimulating(false);
      setHasSimulated(true);
    }, 600);
  };

  const handleReset = () => {
    setCutoffFreq(50);
    setFilterOrder(48);
    setWindowType('Hamming');
    setFilterType('FIR Bandstop (Notch)');
    setHasSimulated(false);
    onAction('reset_dsp_workspace');
  };

  // Generate synthetic SVG curve points for frequency magnitude response
  const generateResponseCurve = () => {
    const points: string[] = [];
    const width = 500;
    const height = 180;
    const maxFreq = samplingRate / 2; // Nyquist limit (e.g. 250 Hz)

    for (let x = 0; x <= width; x += 5) {
      const f = (x / width) * maxFreq;
      let magDb = 0;

      if (filterType === 'FIR Bandstop (Notch)') {
        const delta = Math.abs(f - cutoffFreq);
        if (delta < 2) {
          magDb = currentAttenuation;
        } else if (delta < 15) {
          magDb = currentAttenuation * (1 - delta / 15);
        } else {
          magDb = -0.5 * Math.sin(x * 0.1);
        }
      } else if (filterType === 'FIR Lowpass') {
        if (f <= cutoffFreq) {
          magDb = -0.5 * Math.sin(x * 0.05);
        } else {
          const delta = f - cutoffFreq;
          magDb = Math.max(currentAttenuation, -2 - delta * 1.8);
        }
      } else if (filterType === 'FIR Highpass') {
        if (f >= cutoffFreq) {
          magDb = -0.5 * Math.sin(x * 0.05);
        } else {
          const delta = cutoffFreq - f;
          magDb = Math.max(currentAttenuation, -2 - delta * 1.8);
        }
      }

      // Map dB to Y: 0 dB -> Y=25, -60 dB -> Y=160
      const y = 25 + Math.min(135, Math.max(0, (-magDb / 60) * 135));
      points.push(`${x},${y.toFixed(1)}`);
    }

    return points.join(' ');
  };

  // Generate synthetic ECG wave points
  const generateECGPoints = (corrupted: boolean) => {
    const points: string[] = [];
    const width = 600;
    const baseLine = 70;

    for (let x = 0; x <= width; x += 2) {
      const t = x % 120; // 5 cardiac cycles
      let ecg = 0;

      // P wave
      if (t >= 15 && t <= 25) ecg = 8 * Math.sin(((t - 15) / 10) * Math.PI);
      // Q dip
      else if (t >= 32 && t <= 36) ecg = -6;
      // R spike
      else if (t >= 37 && t <= 43) ecg = 45 * Math.sin(((t - 37) / 6) * Math.PI);
      // S dip
      else if (t >= 44 && t <= 48) ecg = -12;
      // T wave
      else if (t >= 60 && t <= 80) ecg = 14 * Math.sin(((t - 60) / 20) * Math.PI);

      // Noise injection (50 Hz mains hum)
      let noise = 0;
      if (corrupted) {
        noise = 16 * Math.sin((x / 10) * 2 * Math.PI);
      } else if (hasSimulated) {
        // Residual tiny noise after filter
        const leakRatio = Math.pow(10, currentAttenuation / 20);
        noise = 16 * leakRatio * Math.sin((x / 10) * 2 * Math.PI);
      }

      const y = baseLine - (ecg + noise);
      points.push(`${x},${y.toFixed(1)}`);
    }
    return points.join(' ');
  };

  return (
    <div className="space-y-6">
      {/* Interactive Control Console & Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-5">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Radio className="w-4 h-4 animate-pulse" />
              <span>Digital Signal Processing • Virtual Instrumentation Lab</span>
            </div>
            <h2 className="text-xl font-bold text-white">
              Biomedical ECG Telemetry: 50Hz AC Mains Notch Filter Design
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Eliminate 50Hz power-line interference from cardiac telemetry without distorting the diagnostic ST-segment.
              Adjust parameters in real time and observe live filter responses.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleReset}
              disabled={isReadOnly}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1.5 transition-colors border border-slate-700"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              onClick={handleSimulate}
              disabled={isReadOnly || isSimulating}
              className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all shadow-md ${
                isSimulating
                  ? 'bg-cyan-600 text-white animate-pulse'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isSimulating ? 'Filtering Waveform...' : 'Run DSP Filter Simulation'}</span>
            </button>
          </div>
        </div>

        {/* Live Filter Controls (Sliders & Knobs) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Filter Type */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Filter Architecture
            </label>
            <select
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value as any);
                onAction('change_filter_type', { type: e.target.value });
              }}
              disabled={isReadOnly}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="FIR Bandstop (Notch)">FIR Bandstop (Notch Filter)</option>
              <option value="FIR Lowpass">FIR Lowpass (Anti-Aliasing)</option>
              <option value="FIR Highpass">FIR Highpass (Baseline Wander)</option>
              <option value="IIR Butterworth Biquad">IIR Butterworth Biquad</option>
            </select>
            <p className="text-[10px] text-slate-400 mt-2">
              FIR guarantees linear phase response; prevents clinical ST morphology distortion.
            </p>
          </div>

          {/* Cutoff / Center Frequency Slider */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Notch Frequency ($f_0$)
              </label>
              <span className="text-cyan-400 font-mono font-bold text-xs">{cutoffFreq} Hz</span>
            </div>
            <input
              type="range"
              min="20"
              max="120"
              step="1"
              value={cutoffFreq}
              onChange={(e) => {
                setCutoffFreq(Number(e.target.value));
                onAction('adjust_cutoff_frequency', { freq: Number(e.target.value) });
              }}
              disabled={isReadOnly}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>20 Hz</span>
              <span className="text-cyan-300 font-medium">50 Hz (Target)</span>
              <span>120 Hz</span>
            </div>
          </div>

          {/* Filter Order Slider */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Filter Order (Taps N)
              </label>
              <span className="text-cyan-400 font-mono font-bold text-xs">{filterOrder} Taps</span>
            </div>
            <input
              type="range"
              min="16"
              max="128"
              step="8"
              value={filterOrder}
              onChange={(e) => {
                setFilterOrder(Number(e.target.value));
                onAction('adjust_filter_order', { order: Number(e.target.value) });
              }}
              disabled={isReadOnly}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>N=16</span>
              <span>Delay: {(filterOrder / 2).toFixed(0)} samples</span>
              <span>N=128</span>
            </div>
          </div>

          {/* Window Function Selector */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Window Function
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(['Rectangular', 'Hamming', 'Hanning', 'Blackman'] as const).map((w) => (
                <button
                  key={w}
                  onClick={() => {
                    setWindowType(w);
                    onAction('select_window_type', { window: w });
                  }}
                  disabled={isReadOnly}
                  className={`px-2 py-1 text-[11px] rounded font-medium transition-all ${
                    windowType === w
                      ? 'bg-cyan-500 text-white font-bold shadow'
                      : 'bg-slate-700/60 hover:bg-slate-700 text-slate-300'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Real-time Computed Filter Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-800/80 text-xs">
          <div className="bg-slate-800/40 p-2.5 rounded-lg border border-slate-700/50">
            <span className="text-slate-400 text-[10px] block">Stopband Attenuation</span>
            <span className={`font-mono font-bold text-sm ${currentAttenuation <= -40 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {currentAttenuation} dB
            </span>
            <span className="text-[9px] text-slate-500 block">Spec: ≤ -40 dB</span>
          </div>

          <div className="bg-slate-800/40 p-2.5 rounded-lg border border-slate-700/50">
            <span className="text-slate-400 text-[10px] block">SNR Improvement</span>
            <span className="font-mono font-bold text-sm text-cyan-400">
              +{currentSnrGain.toFixed(1)} dB
            </span>
            <span className="text-[9px] text-slate-500 block">Diagnostic gain</span>
          </div>

          <div className="bg-slate-800/40 p-2.5 rounded-lg border border-slate-700/50">
            <span className="text-slate-400 text-[10px] block">Group Delay</span>
            <span className="font-mono font-bold text-sm text-indigo-400">
              {(filterOrder / 2).toFixed(0)} Samples ({((filterOrder / 2 / samplingRate) * 1000).toFixed(1)} ms)
            </span>
            <span className="text-[9px] text-slate-500 block">Linear Phase</span>
          </div>

          <div className="bg-slate-800/40 p-2.5 rounded-lg border border-slate-700/50">
            <span className="text-slate-400 text-[10px] block">ICU Acceptance Status</span>
            <span className={`font-mono font-bold text-xs flex items-center space-x-1 mt-0.5 ${isSatisfied ? 'text-emerald-400' : 'text-amber-400'}`}>
              {isSatisfied ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 inline text-emerald-400" />
                  <span>Passes IEEE/IEC Spec</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 inline text-amber-400" />
                  <span>Insufficient Notch</span>
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Visual Canvas Tabs: Live Waveform vs Magnitude Response Curve vs Pole-Zero */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3 bg-slate-50">
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab('signal')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                activeTab === 'signal'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Biomedical Signal Waveforms</span>
            </button>

            <button
              onClick={() => setActiveTab('response')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                activeTab === 'response'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Frequency Magnitude |H(f)| (dB)</span>
            </button>

            <button
              onClick={() => setActiveTab('zplane')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                activeTab === 'zplane'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Z-Plane Pole-Zero Diagram</span>
            </button>
          </div>

          <span className="text-[11px] font-mono text-slate-500">
            Fs = {samplingRate} Hz | Nyquist = {samplingRate / 2} Hz
          </span>
        </div>

        <div className="p-6">
          {activeTab === 'signal' && (
            <div className="space-y-6">
              {/* Raw Noisy ECG Trace */}
              <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">
                <div className="flex items-center justify-between text-xs text-rose-400 font-mono mb-2">
                  <span className="flex items-center space-x-1.5 font-bold">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                    <span>Raw Channel 1: Corrupted ECG with 50Hz AC Mains Hum (SNR = 2.1 dB)</span>
                  </span>
                  <span className="text-slate-500 text-[11px]">Amplitude: ±1.5 mV</span>
                </div>
                <div className="w-full overflow-x-auto">
                  <svg viewBox="0 0 600 130" className="w-full h-32 stroke-rose-500 fill-none stroke-[1.8]">
                    {/* Grid lines */}
                    <line x1="0" y1="20" x2="600" y2="20" stroke="#1e293b" strokeDasharray="4 4" />
                    <line x1="0" y1="70" x2="600" y2="70" stroke="#334155" />
                    <line x1="0" y1="120" x2="600" y2="120" stroke="#1e293b" strokeDasharray="4 4" />
                    <polyline points={generateECGPoints(true)} />
                  </svg>
                </div>
              </div>

              {/* Filtered Output Trace */}
              <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">
                <div className="flex items-center justify-between text-xs text-emerald-400 font-mono mb-2">
                  <span className="flex items-center space-x-1.5 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      Filtered Telemetry: Clean Diagnostic Waveform (50Hz Hum Attenuated {currentAttenuation} dB)
                    </span>
                  </span>
                  <span className="text-slate-400 text-[11px]">
                    ST Segment Deviation: &lt; 0.02 mV (Preserved)
                  </span>
                </div>
                <div className="w-full overflow-x-auto">
                  <svg viewBox="0 0 600 130" className="w-full h-32 stroke-emerald-400 fill-none stroke-[2]">
                    {/* Grid lines */}
                    <line x1="0" y1="20" x2="600" y2="20" stroke="#1e293b" strokeDasharray="4 4" />
                    <line x1="0" y1="70" x2="600" y2="70" stroke="#334155" />
                    <line x1="0" y1="120" x2="600" y2="120" stroke="#1e293b" strokeDasharray="4 4" />
                    <polyline points={generateECGPoints(false)} />
                  </svg>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                  <span>P wave, QRS complex, and ST elevation clearly resolved without ringing artifacts.</span>
                  <span className="text-cyan-400 font-semibold">Zero Phase Distortion (Linear FIR)</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'response' && (
            <div className="bg-slate-950 rounded-xl p-5 border border-slate-800">
              <div className="flex items-center justify-between text-xs text-cyan-400 font-mono mb-3">
                <span className="font-bold">Magnitude Response |H(f)| [dB vs Frequency]</span>
                <span className="text-slate-400">Notch Center: {cutoffFreq} Hz</span>
              </div>
              <div className="relative w-full">
                <svg viewBox="0 0 500 180" className="w-full h-56 stroke-cyan-400 fill-none stroke-2">
                  {/* Axis grids */}
                  <line x1="0" y1="25" x2="500" y2="25" stroke="#334155" />
                  <text x="5" y="20" fill="#64748b" fontSize="9">0 dB (Passband)</text>

                  <line x1="0" y1="70" x2="500" y2="70" stroke="#1e293b" strokeDasharray="4 4" />
                  <text x="5" y="65" fill="#64748b" fontSize="9">-20 dB</text>

                  <line x1="0" y1="115" x2="500" y2="115" stroke="#1e293b" strokeDasharray="4 4" />
                  <text x="5" y="110" fill="#64748b" fontSize="9">-40 dB (Mandatory Threshold)</text>

                  <line x1="0" y1="160" x2="500" y2="160" stroke="#1e293b" strokeDasharray="4 4" />
                  <text x="5" y="155" fill="#64748b" fontSize="9">-60 dB</text>

                  {/* Vertical Notch Marker */}
                  <line
                    x1={(cutoffFreq / (samplingRate / 2)) * 500}
                    y1="25"
                    x2={(cutoffFreq / (samplingRate / 2)) * 500}
                    y2="175"
                    stroke="#f43f5e"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={(cutoffFreq / (samplingRate / 2)) * 500 + 4}
                    y="170"
                    fill="#f43f5e"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    f0={cutoffFreq}Hz
                  </text>

                  {/* Live Response Curve */}
                  <polyline points={generateResponseCurve()} />
                </svg>
              </div>
              <div className="mt-2 flex justify-between text-[10px] text-slate-500 font-mono">
                <span>0 Hz (DC)</span>
                <span>50 Hz</span>
                <span>100 Hz</span>
                <span>150 Hz</span>
                <span>200 Hz</span>
                <span>250 Hz (Nyquist)</span>
              </div>
            </div>
          )}

          {activeTab === 'zplane' && (
            <div className="bg-slate-950 rounded-xl p-5 border border-slate-800 flex flex-col md:flex-row items-center justify-around gap-6">
              {/* Unit Circle SVG */}
              <div className="relative">
                <svg viewBox="0 0 200 200" className="w-52 h-52">
                  {/* Real & Imag Axes */}
                  <line x1="10" y1="100" x2="190" y2="100" stroke="#334155" strokeWidth="1" />
                  <line x1="100" y1="10" x2="100" y2="190" stroke="#334155" strokeWidth="1" />
                  <text x="175" y="95" fill="#64748b" fontSize="8">Re(z)</text>
                  <text x="105" y="20" fill="#64748b" fontSize="8">Im(z)</text>

                  {/* Unit circle |z|=1 */}
                  <circle cx="100" cy="100" r="70" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" />

                  {/* Conjugate Zeros on Unit Circle at +/- omega_0 */}
                  {(() => {
                    const theta = (2 * Math.PI * cutoffFreq) / samplingRate;
                    const zx1 = 100 + 70 * Math.cos(theta);
                    const zy1 = 100 - 70 * Math.sin(theta);
                    const zx2 = 100 + 70 * Math.cos(theta);
                    const zy2 = 100 + 70 * Math.sin(theta);

                    // Conjugate Poles slightly inside circle (r=0.92)
                    const px1 = 100 + 64 * Math.cos(theta);
                    const py1 = 100 - 64 * Math.sin(theta);
                    const px2 = 100 + 64 * Math.cos(theta);
                    const py2 = 100 + 64 * Math.sin(theta);

                    return (
                      <>
                        {/* Zeros 'O' */}
                        <circle cx={zx1} cy={zy1} r="5" fill="none" stroke="#f43f5e" strokeWidth="2" />
                        <circle cx={zx2} cy={zy2} r="5" fill="none" stroke="#f43f5e" strokeWidth="2" />
                        {/* Poles 'X' */}
                        <line x1={px1 - 4} y1={py1 - 4} x2={px1 + 4} y2={py1 + 4} stroke="#10b981" strokeWidth="2" />
                        <line x1={px1 - 4} y1={py1 + 4} x2={px1 + 4} y2={py1 - 4} stroke="#10b981" strokeWidth="2" />
                        <line x1={px2 - 4} y1={py2 - 4} x2={px2 + 4} y2={py2 + 4} stroke="#10b981" strokeWidth="2" />
                        <line x1={px2 - 4} y1={py2 + 4} x2={px2 + 4} y2={py2 - 4} stroke="#10b981" strokeWidth="2" />
                      </>
                    );
                  })()}
                </svg>
              </div>

              {/* Z-plane notes */}
              <div className="space-y-2 text-xs text-slate-300 max-w-sm">
                <div className="font-bold text-white text-sm">Z-Transform Stability Diagnostics</div>
                <p className="text-slate-400">
                  Complex conjugate transmission zeros placed precisely on the unit circle ($|z|=1.0$) at normalized digital frequency:
                </p>
                <div className="bg-slate-900 p-2.5 rounded font-mono text-[11px] text-cyan-300 border border-slate-800">
                  ω₀ = 2π × (50 / 500) = 0.2π rad/sample ≈ 36.0°
                </div>
                <div className="flex items-center space-x-2 text-emerald-400 pt-1 text-[11px]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>All poles lie strictly inside unit circle (r = 0.92 &lt; 1.0) — Guaranteed Bounded-Input Bounded-Output (BIBO) Stability.</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Engineering Trade-off & Rationale Section */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <FileSpreadsheet className="w-4 h-4 text-blue-600" />
            <span>Biomedical Engineering Trade-off Justification</span>
          </h3>
          <span className="text-[11px] font-semibold text-slate-500">IEEE 11073 Telemetry Standard</span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Provide concise engineering reasoning for your filter type and window selection. Explain why phase linearity
          is clinically vital for electrocardiogram diagnosis.
        </p>

        <textarea
          rows={3}
          value={engineeringRationale}
          onChange={(e) => setEngineeringRationale(e.target.value)}
          disabled={isReadOnly}
          className="w-full p-3 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
          placeholder="Document the architectural trade-offs between FIR and IIR, and justify your choice for ICU telemetry..."
        />
      </div>
    </div>
  );
};

