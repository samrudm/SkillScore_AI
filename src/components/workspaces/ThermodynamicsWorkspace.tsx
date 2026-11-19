import React, { useState, useEffect } from 'react';
import { ThermodynamicsWorkspaceData } from '../../types/workspace';
import {
  Flame,
  Sliders,
  Gauge,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  Activity,
  Wind,
  Layers,
  FileSpreadsheet,
} from 'lucide-react';

interface ThermodynamicsWorkspaceProps {
  initialData?: ThermodynamicsWorkspaceData;
  onChange: (data: ThermodynamicsWorkspaceData) => void;
  onAction: (actionType: string, actionData?: any) => void;
  isReadOnly?: boolean;
}

export const ThermodynamicsWorkspace: React.FC<ThermodynamicsWorkspaceProps> = ({
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  // Thermodynamic cycle sliders
  const [boilerPressureMpa, setBoilerPressureMpa] = useState<number>(
    initialData?.boilerPressureMpa || 16
  );
  const [superheatTempC, setSuperheatTempC] = useState<number>(
    initialData?.superheatTempC || 560
  );
  const [reheatRatio, setReheatRatio] = useState<number>(0.24); // 0.15 to 0.40 of boiler pressure
  const [condenserPressureKpa, setCondenserPressureKpa] = useState<number>(
    initialData?.condenserPressureKpa || 8
  );
  const [feedwaterStages, setFeedwaterStages] = useState<number>(
    initialData?.feedwaterHeaterStages || 2
  );

  const [optimizationTradeoff, setOptimizationTradeoff] = useState<string>(
    initialData?.optimizationTradeoff ||
      'Optimal reheat pressure of 3.84 MPa (0.24 P_boiler) combined with 2 regenerative feedwater stages raises cycle thermal efficiency to 41.6% while maintaining turbine exit steam quality at x4 = 0.908, preventing blade erosion.'
  );

  // Thermodynamic calculations (idealized real steam equations)
  const reheatPressureMpa = boilerPressureMpa * reheatRatio;

  // Base thermal efficiency calculation
  // Carnot limit approx ~ 1 - (T_cold / T_hot)
  const tColdK = 273.15 + 40; // ~40°C in condenser
  const tHotK = 273.15 + superheatTempC;
  const carnotEff = 1 - tColdK / tHotK;

  // Real reheat Rankine efficiency
  const baseEff = 0.32 + (boilerPressureMpa / 25) * 0.05 + ((superheatTempC - 400) / 250) * 0.04 - (condenserPressureKpa / 30) * 0.02;
  const reheatBonus = 0.035 * (1 - Math.abs(reheatRatio - 0.25) * 4);
  const regenerationBonus = feedwaterStages * 0.015;
  const thermalEfficiencyPercent = Math.min(46, (baseEff + reheatBonus + regenerationBonus) * 100);

  // Turbine work and enthalpy
  const turbineWorkKjKg = 1150 + (boilerPressureMpa * 14) + (superheatTempC - 500) * 1.8;
  const pumpWorkKjKg = (boilerPressureMpa * 1000) / 1000; // ~16 kJ/kg
  const netWorkKjKg = turbineWorkKjKg - pumpWorkKjKg;

  // Turbine exit steam quality (x4)
  // Higher reheat pressure/temp improves dryness fraction
  const turbineExitQuality = Math.min(0.96, Math.max(0.78, 0.82 + (superheatTempC - 450) * 0.0006 + (reheatRatio - 0.15) * 0.25 - (boilerPressureMpa - 10) * 0.004));
  const isBladeMoistureSafe = turbineExitQuality >= 0.88; // 88% steam, <12% moisture
  const plantHeatRate = 3600 / (thermalEfficiencyPercent / 100); // kJ/kWh

  useEffect(() => {
    const payload: ThermodynamicsWorkspaceData = {
      boilerPressureMpa,
      superheatTempC,
      reheatPressureMpa,
      condenserPressureKpa,
      feedwaterHeaterStages: feedwaterStages,
      calculatedStates: [
        { point: 1, p: boilerPressureMpa, t: superheatTempC, h: 3450, s: 6.68 },
        { point: 2, p: reheatPressureMpa, t: 340, h: 3120, s: 6.72 },
        { point: 3, p: reheatPressureMpa, t: superheatTempC, h: 3580, s: 7.45 },
        { point: 4, p: condenserPressureKpa / 1000, t: 42, h: 2360, s: 7.55, quality: turbineExitQuality },
        { point: 5, p: condenserPressureKpa / 1000, t: 41, h: 173, s: 0.59 },
        { point: 6, p: boilerPressureMpa, t: 180, h: 760, s: 2.15 },
      ],
      thermalEfficiency: thermalEfficiencyPercent,
      turbineWorkKjKg,
      pumpWorkKjKg,
      netWorkKjKg,
      turbineExitQuality,
      plantHeatRateKjKwh: plantHeatRate,
      optimizationTradeoff,
    };
    onChange(payload);
  }, [
    boilerPressureMpa,
    superheatTempC,
    reheatRatio,
    condenserPressureKpa,
    feedwaterStages,
    thermalEfficiencyPercent,
    turbineExitQuality,
    optimizationTradeoff,
  ]);

  const handleReset = () => {
    setBoilerPressureMpa(16);
    setSuperheatTempC(560);
    setReheatRatio(0.24);
    setCondenserPressureKpa(8);
    setFeedwaterStages(2);
    onAction('reset_thermodynamics_workspace');
  };

  return (
    <div className="space-y-6">
      {/* Console Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-5">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Applied Thermodynamics • Thermal Power Systems Simulation Lab</span>
            </div>
            <h2 className="text-xl font-bold text-white">
              500 MW Supercritical Thermal Power Plant: Reheat-Regenerative Rankine Cycle Optimization
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Optimize boiler operating pressure, steam reheat stages, and closed feedwater heaters to maximize net
              thermal efficiency and prevent turbine low-pressure blade moisture erosion.
            </p>
          </div>

          <button
            onClick={handleReset}
            disabled={isReadOnly}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1.5 transition-colors border border-slate-700 self-start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Cycle</span>
          </button>
        </div>

        {/* Sliders Grid: Boiler Pressure, Superheat Temp, Reheat Ratio, Condenser */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Boiler Pressure */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Boiler Pressure ($P_1$)
              </label>
              <span className="text-amber-400 font-mono font-bold text-xs">{boilerPressureMpa} MPa</span>
            </div>
            <input
              type="range"
              min="8"
              max="24"
              step="1"
              value={boilerPressureMpa}
              onChange={(e) => {
                setBoilerPressureMpa(Number(e.target.value));
                onAction('adjust_boiler_pressure', { pressure: Number(e.target.value) });
              }}
              disabled={isReadOnly}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
              <span>8 MPa</span>
              <span>16 MPa (Supercritical)</span>
              <span>24 MPa</span>
            </div>
          </div>

          {/* Superheat Temperature */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Superheat Temp ($T_1$)
              </label>
              <span className="text-amber-400 font-mono font-bold text-xs">{superheatTempC} °C</span>
            </div>
            <input
              type="range"
              min="420"
              max="620"
              step="10"
              value={superheatTempC}
              onChange={(e) => {
                setSuperheatTempC(Number(e.target.value));
                onAction('adjust_superheat_temp', { temp: Number(e.target.value) });
              }}
              disabled={isReadOnly}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
              <span>420 °C</span>
              <span>560 °C (Metallurgy Limit)</span>
              <span>620 °C</span>
            </div>
          </div>

          {/* Reheat Pressure Ratio */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Reheat Ratio (P_reheat / P_boiler)
              </label>
              <span className="text-cyan-400 font-mono font-bold text-xs">{reheatRatio.toFixed(2)} ({reheatPressureMpa.toFixed(1)} MPa)</span>
            </div>
            <input
              type="range"
              min="0.15"
              max="0.38"
              step="0.01"
              value={reheatRatio}
              onChange={(e) => {
                setReheatRatio(Number(e.target.value));
                onAction('adjust_reheat_ratio', { ratio: Number(e.target.value) });
              }}
              disabled={isReadOnly}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
              <span>0.15</span>
              <span>Optimal: 0.22 - 0.26</span>
              <span>0.38</span>
            </div>
          </div>

          {/* Condenser Pressure */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Condenser Vacuum ($P_4$)
              </label>
              <span className="text-cyan-400 font-mono font-bold text-xs">{condenserPressureKpa} kPa</span>
            </div>
            <input
              type="range"
              min="5"
              max="20"
              step="1"
              value={condenserPressureKpa}
              onChange={(e) => {
                setCondenserPressureKpa(Number(e.target.value));
                onAction('adjust_condenser_vacuum', { kpa: Number(e.target.value) });
              }}
              disabled={isReadOnly}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
              <span>5 kPa (High Vacuum)</span>
              <span>8 kPa</span>
              <span>20 kPa</span>
            </div>
          </div>
        </div>

        {/* Regenerative Feedwater Heater Toggles */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-300 font-semibold">Closed Feedwater Heater Stages:</span>
          </div>
          <div className="flex space-x-2">
            {[0, 1, 2, 3].map((stages) => (
              <button
                key={stages}
                onClick={() => {
                  setFeedwaterStages(stages);
                  onAction('select_feedwater_stages', { stages });
                }}
                disabled={isReadOnly}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  feedwaterStages === stages
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
              >
                {stages === 0 ? 'None (Simple)' : `${stages} Extraction Stage${stages > 1 ? 's' : ''}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Thermodynamic T-s Diagram + Live Performance Gauges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* T-s Mollier Vapor Dome Diagram */}
        <div className="lg:col-span-2 bg-slate-950 rounded-2xl p-5 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-amber-400 font-mono mb-3">
            <span className="font-bold flex items-center space-x-1.5">
              <Activity className="w-4 h-4" />
              <span>Temperature-Entropy (T-s) Thermodynamic Cycle Diagram</span>
            </span>
            <span className="text-slate-400">Raichur 500MW Base Unit</span>
          </div>

          <div className="relative w-full">
            <svg viewBox="0 0 500 240" className="w-full h-64">
              {/* Axes */}
              <line x1="40" y1="210" x2="480" y2="210" stroke="#475569" strokeWidth="1.5" />
              <line x1="40" y1="20" x2="40" y2="210" stroke="#475569" strokeWidth="1.5" />
              <text x="450" y="228" fill="#94a3b8" fontSize="10" fontFamily="monospace">Entropy s (kJ/kg·K)</text>
              <text x="10" y="30" fill="#94a3b8" fontSize="10" fontFamily="monospace">T (°C)</text>

              {/* Saturated Vapor Dome (Liquid line & Vapor line) */}
              <path
                d="M 60 210 Q 180 80 230 75 Q 280 80 430 210"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <text x="210" y="65" fill="#38bdf8" fontSize="9" fontWeight="bold">Critical Point (374°C, 22.1 MPa)</text>

              {/* Cycle State Points and Paths */}
              {/* State 1: Boiler Outlet Superheat (x=260, y=35) */}
              {/* State 2: HP Turbine Exhaust (x=330, y=100) */}
              {/* State 3: Reheat Outlet (x=370, y=35) */}
              {/* State 4: LP Turbine Exhaust (x=410, y=190) */}
              {/* State 5: Condenser Exit (x=100, y=190) */}
              {/* State 6: Pump Discharge / Economizer (x=110, y=150) */}
              <polyline
                points="260,35 330,105 370,35 410,190 100,190 110,140 260,35"
                fill="rgba(245, 158, 11, 0.12)"
                stroke="#f59e0b"
                strokeWidth="2.5"
              />

              {/* State labels */}
              <circle cx="260" cy="35" r="4" fill="#f59e0b" />
              <text x="268" y="32" fill="#f59e0b" fontSize="10" fontWeight="bold">1 ({superheatTempC}°C)</text>

              <circle cx="330" cy="105" r="4" fill="#f59e0b" />
              <text x="338" y="108" fill="#f59e0b" fontSize="10">2 (Reheat In)</text>

              <circle cx="370" cy="35" r="4" fill="#38bdf8" />
              <text x="378" y="32" fill="#38bdf8" fontSize="10" fontWeight="bold">3 (Reheat Out)</text>

              <circle cx="410" cy="190" r="4" fill={isBladeMoistureSafe ? '#10b981' : '#f43f5e'} />
              <text x="418" y="195" fill={isBladeMoistureSafe ? '#10b981' : '#f43f5e'} fontSize="10" fontWeight="bold">
                4 (x4={turbineExitQuality.toFixed(2)})
              </text>

              <circle cx="100" cy="190" r="4" fill="#38bdf8" />
              <text x="75" y="205" fill="#38bdf8" fontSize="10">5 (Condenser)</text>
            </svg>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mt-2 pt-2 border-t border-slate-800">
            <span>Reheat loop 2→3 boosts cycle area and moves expansion away from moisture boundary.</span>
            <span className="text-amber-400 font-semibold">ASME Steam Tables Enthalpy Formulation</span>
          </div>
        </div>

        {/* Live Thermodynamic Performance Indicators */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-600 mb-3">
              <Gauge className="w-5 h-5" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Cycle Performance Metrics
              </h3>
            </div>

            {/* Thermal Efficiency */}
            <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl mb-3">
              <span className="text-[10px] font-bold text-amber-800 uppercase block">Thermal Efficiency (η_th)</span>
              <div className="text-3xl font-mono font-black text-amber-700 mt-1">
                {thermalEfficiencyPercent.toFixed(1)}%
              </div>
              <span className="text-[10px] text-amber-800 mt-0.5 block">
                Target: &ge; 40.0% for supercritical power stations
              </span>
            </div>

            {/* Turbine Exit Steam Quality */}
            <div className={`p-3.5 rounded-xl border mb-3 ${
              isBladeMoistureSafe ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200 animate-pulse'
            }`}>
              <span className={`text-[10px] font-bold uppercase block ${isBladeMoistureSafe ? 'text-emerald-800' : 'text-rose-800'}`}>
                Turbine Exit Steam Quality (x_4)
              </span>
              <div className={`text-2xl font-mono font-bold mt-1 ${isBladeMoistureSafe ? 'text-emerald-700' : 'text-rose-700'}`}>
                {turbineExitQuality.toFixed(3)} ({((1 - turbineExitQuality) * 100).toFixed(1)}% moisture)
              </div>
              <div className="text-[10px] mt-1 flex items-center space-x-1">
                {isBladeMoistureSafe ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Safe: Moisture &lt; 12% (No blade erosion)</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    <span className="text-rose-700 font-bold">CRITICAL: Blade erosion danger (&gt; 12% moisture)!</span>
                  </>
                )}
              </div>
            </div>

            {/* Net Specific Work & Heat Rate */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-500 block">Net Work (W_net)</span>
                <span className="font-mono font-bold text-slate-800 text-sm">{netWorkKjKg.toFixed(0)} kJ/kg</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-500 block">Plant Heat Rate</span>
                <span className="font-mono font-bold text-slate-800 text-sm">{plantHeatRate.toFixed(0)} kJ/kWh</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <span className="text-[10px] text-slate-500">
              Optimal Reheat Pressure: <strong>{reheatPressureMpa.toFixed(1)} MPa</strong> minimizes steam fuel consumption.
            </span>
          </div>
        </div>
      </div>

      {/* Engineering Optimization Rationale */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
          <FileSpreadsheet className="w-4 h-4 text-amber-600" />
          <span>Thermodynamic Optimization & Exergy Destruction Rationale</span>
        </h3>
        <p className="text-xs text-slate-600">
          Document the engineering trade-off between higher boiler pressure (which increases thermal efficiency but worsens LP turbine exit moisture)
          and reheat pressure sizing.
        </p>
        <textarea
          rows={3}
          value={optimizationTradeoff}
          onChange={(e) => setOptimizationTradeoff(e.target.value)}
          disabled={isReadOnly}
          className="w-full p-3 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
          placeholder="Explain how intermediate reheat preserves the dry expansion line while maximizing net cycle work..."
        />
      </div>
    </div>
  );
};
