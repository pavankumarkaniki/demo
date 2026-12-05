import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, BookOpen, Layers, ShieldAlert, Cpu, Activity, CheckCircle2, RotateCcw, Lock, RefreshCw, Clock, Box, Eye } from 'lucide-react';
import TerminalLog from './TerminalLog';
import EngineeringAssembly from './EngineeringAssembly';
import Turbofan3DViewer from './Turbofan3DViewer';
import { TelemetryData, SystemState, ChecklistStep, ApplicationTheme } from '../types';
import { fetchManualsFromDirectus, DirectusManual } from '../services/directusService';

interface WorkspaceProps {
  theme: ApplicationTheme;
  activeMissionId?: string;
  onBackToLanding: () => void;
}

export default function Workspace({ theme, activeMissionId = 'TP-401', onBackToLanding }: WorkspaceProps) {
  const isCad = theme === 'cad-paper';
  const [utcTime, setUtcTime] = useState<string>('');
  const [mouseCoords, setMouseCoords] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [liveManuals, setLiveManuals] = useState<DirectusManual[]>([]);
  
  // 3D Canvas & Explode State
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [explodeAmount, setExplodeAmount] = useState<number>(0.35);
  const [selected3DPart, setSelected3DPart] = useState<string | null>(null);

  useEffect(() => {
    fetchManualsFromDirectus().then(setLiveManuals);
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const utcString = now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
      setUtcTime(utcString);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMouseCoords({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const [system, setSystem] = useState<SystemState>({
    isDiagnosticRunning: false,
    isCompleted: false,
    valves: {
      mv101: 'OPEN',
      bv302: 'OPEN',
    },
    pumps: {
      bp201: 'ON',
    },
    logs: [
      { timestamp: '20:04:10', message: 'X2-iDoc Control Room Interface initialized.', type: 'system' },
      { timestamp: '20:04:12', message: 'Ready for turbine diagnostic sweep.', type: 'info' }
    ],
    activeChecklistIndex: 0,
  });

  const [activePanelTab, setActivePanelTab] = useState<'checklist' | 'manual'>('checklist');
  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryData[]>([]);
  const [currentTelemetry, setCurrentTelemetry] = useState<TelemetryData>({
    time: '0s',
    rpm: 12450,
    fuelFlow: 0.4,
    coreTemp: 380,
    pressure: 25,
  });

  const [checklist, setChecklist] = useState<ChecklistStep[]>([
    {
      id: 'diag-sweep',
      label: 'INITIATE DIAGNOSTIC SWEEP',
      description: 'Initialize a full system diagnostic to identify fuel delivery loop fault.',
      isDone: false
    },
    {
      id: 'read-manual',
      label: 'CONSULT MANUAL EWS-T-GT-402',
      description: 'Open Technical Reference manual to locate operational guidelines for pressure drops.',
      isDone: false
    },
    {
      id: 'isolate-valve',
      label: 'LOCATE & CLOSE BYPASS VALVE BV-302',
      description: 'Find BV-302 bypass line valve in interactive schematic and command it to CLOSE.',
      isDone: false
    },
    {
      id: 'cycle-pump',
      label: 'CYCLE BOOST PUMP BP-201',
      description: 'Cycle BP-201 power (turn OFF then ON) to recalibrate fuel pressure ratios.',
      isDone: false
    },
    {
      id: 'verify-telemetry',
      label: 'VERIFY TELEMETRY LEVEL STABILIZATION',
      description: 'Verify boost pressure is >= 45 PSI, core temp >= 750 °C, and fuel flow >= 1.7 kg/s.',
      isDone: false
    },
    {
      id: 'lock-console',
      label: 'SECURE CONSOLE OPERATIONAL LOGS',
      description: 'Commit telemetry logs and secure the console to complete certification run.',
      isDone: false
    }
  ]);

  useEffect(() => {
    let tickCount = 0;
    const interval = setInterval(() => {
      tickCount++;

      let targetPressure = 48;
      let targetFuelFlow = 1.85;
      let targetCoreTemp = 785;
      let targetRPM = 14500;

      if (system.valves.bv302 === 'OPEN') {
        targetPressure = 24 + Math.sin(tickCount * 0.5) * 1.5;
        targetFuelFlow = 0.45 + Math.sin(tickCount * 0.3) * 0.05;
        targetCoreTemp = 370 + Math.sin(tickCount * 0.1) * 5;
        targetRPM = 12400 + Math.sin(tickCount * 0.2) * 80;
      } else {
        if (system.pumps.bp201 === 'OFF') {
          targetPressure = 2;
          targetFuelFlow = 0.02;
          targetCoreTemp = 280;
          targetRPM = 8400;
        } else {
          targetPressure = 51.4 + Math.sin(tickCount * 0.2) * 0.6;
          targetFuelFlow = 1.88 + Math.sin(tickCount * 0.4) * 0.03;
          targetCoreTemp = 786 + Math.sin(tickCount * 0.1) * 3;
          targetRPM = 14520 + Math.sin(tickCount * 0.15) * 30;
        }
      }

      setCurrentTelemetry(prev => {
        const smoothing = 0.18;
        const newPressure = prev.pressure + (targetPressure - prev.pressure) * smoothing;
        const newFuelFlow = prev.fuelFlow + (targetFuelFlow - prev.fuelFlow) * smoothing;
        const newCoreTemp = prev.coreTemp + (targetCoreTemp - prev.coreTemp) * smoothing;
        const newRPM = prev.rpm + (targetRPM - prev.rpm) * smoothing;

        const nextData: TelemetryData = {
          time: `${tickCount}s`,
          rpm: Math.round(newRPM),
          fuelFlow: parseFloat(newFuelFlow.toFixed(2)),
          coreTemp: Math.round(newCoreTemp),
          pressure: parseFloat(newPressure.toFixed(1))
        };

        setTelemetryHistory(prevHist => {
          const nextHist = [...prevHist, nextData];
          if (nextHist.length > 30) {
            nextHist.shift();
          }
          return nextHist;
        });

        return nextData;
      });

    }, 800);

    return () => clearInterval(interval);
  }, [system.valves.bv302, system.pumps.bp201]);

  useEffect(() => {
    if (
      system.valves.bv302 === 'CLOSED' &&
      system.pumps.bp201 === 'ON' &&
      currentTelemetry.pressure >= 45 &&
      currentTelemetry.coreTemp >= 750 &&
      currentTelemetry.fuelFlow >= 1.7 &&
      checklist[3].isDone &&
      !checklist[4].isDone
    ) {
      addLog('System telemetry meets safe operating parameters. Core temp and boost pressure stabilized.', 'success');
      markChecklistStepDone('verify-telemetry');
    }
  }, [currentTelemetry, system.valves.bv302, system.pumps.bp201, checklist]);

  const handleRunDiagnostic = () => {
    if (system.isDiagnosticRunning) return;
    setSystem(prev => ({ ...prev, isDiagnosticRunning: true }));
    addLog('Initializing system-wide diagnostic sweep...', 'system');

    setTimeout(() => {
      addLog('Scanning fuel line 101: Valve MV-101 is OPEN. Status: OK.', 'info');
      setTimeout(() => {
        addLog('Scanning boost line 201: Pump BP-201 is ON. Registering low pressure (25 PSI). Status: FAULT.', 'warning');
        setTimeout(() => {
          addLog('Scanning bypass line 302: Valve BV-302 is OPEN under load conditions. Fluid bypassing combustor. Status: CRITICAL LEAK.', 'warning');
          markChecklistStepDone('diag-sweep');
          addLog('Diagnostic completed. Consult manual EWS-T-GT-402 to resolve low fuel pressure.', 'success');
        }, 800);
      }, 800);
    }, 800);
  };

  const handleToggleValve = () => {
    if (!checklist[0].isDone) {
      addLog('ACCESS DENIED: Perform diagnostic sweep before overriding mechanical valves.', 'warning');
      return;
    }

    const nextState = system.valves.bv302 === 'OPEN' ? 'CLOSED' : 'OPEN';
    setSystem(prev => ({
      ...prev,
      valves: { ...prev.valves, bv302: nextState }
    }));

    if (nextState === 'CLOSED') {
      addLog('Override signal received: BV-302 solenoid commanded to CLOSE.', 'success');
      addLog('Flow redirected. Awaiting boost pump pressure calibration.', 'info');
      markChecklistStepDone('isolate-valve');
    } else {
      addLog('Override signal received: BV-302 solenoid commanded to OPEN.', 'warning');
    }
  };

  const handleTogglePump = () => {
    if (!checklist[2].isDone) {
      addLog('ACCESS DENIED: Isolate BV-302 bypass line fault before cycling boost pumps.', 'warning');
      return;
    }

    const nextState = system.pumps.bp201 === 'ON' ? 'OFF' : 'ON';
    setSystem(prev => ({
      ...prev,
      pumps: { ...prev.pumps, bp201: nextState }
    }));

    addLog(`Override signal received: BP-201 boost pump power set to ${nextState}.`, nextState === 'ON' ? 'success' : 'warning');
    if (nextState === 'ON' && system.valves.bv302 === 'CLOSED') {
      addLog('BP-201 restarted. Pressure transient building in primary chamber.', 'info');
      markChecklistStepDone('cycle-pump');
    }
  };

  const addLog = (message: string, type: 'info' | 'warning' | 'success' | 'system') => {
    const timeString = new Date().toLocaleTimeString('en-US', { hour12: false });
    setSystem(prev => ({
      ...prev,
      logs: [...prev.logs, { timestamp: timeString, message, type }]
    }));
  };

  const markChecklistStepDone = (stepId: string) => {
    setChecklist(prev => {
      const nextChecklist = prev.map(step => 
        step.id === stepId ? { ...step, isDone: true } : step
      );
      const firstIncompleteIdx = nextChecklist.findIndex(step => !step.isDone);
      setSystem(s => ({
        ...s,
        activeChecklistIndex: firstIncompleteIdx === -1 ? nextChecklist.length : firstIncompleteIdx
      }));
      return nextChecklist;
    });
  };

  const handleLockConsole = () => {
    if (!checklist[4].isDone) {
      addLog('ACCESS DENIED: Telemetry parameters must be fully stabilized before securing logs.', 'warning');
      return;
    }
    markChecklistStepDone('lock-console');
    addLog('X2 core database locked. All operational logs committed securely.', 'system');
    addLog('CONGRATULATIONS: Diagnostic & Maintenance sequence 100% complete.', 'success');
    setSystem(prev => ({ ...prev, isCompleted: true }));
  };

  const handleResetSimulation = () => {
    setSystem({
      isDiagnosticRunning: false,
      isCompleted: false,
      valves: { mv101: 'OPEN', bv302: 'OPEN' },
      pumps: { bp201: 'ON' },
      logs: [
        { timestamp: new Date().toLocaleTimeString(), message: 'Simulation reset to baseline state.', type: 'system' }
      ],
      activeChecklistIndex: 0
    });
    setChecklist(prev => prev.map(step => ({ ...step, isDone: false })));
  };

  return (
    <div className={`min-h-screen pt-16 flex flex-col font-sans select-none ${isCad ? 'cad-grid-light text-slate-800' : 'bg-[#090a0f] text-slate-200'}`}>
      {/* WORKSPACE SUB-HEADER / METADATA BAR */}
      <div className={`px-6 py-3 border-b flex flex-wrap items-center justify-between gap-4 font-mono text-xs ${isCad ? 'bg-white/80 border-[#CBD5E1]' : 'bg-[#11131c] border-[#222638]'}`}>
        <div className="flex items-center gap-4">
          <button
            onClick={onBackToLanding}
            className="flex items-center gap-1.5 px-3 py-1 bg-purple-600/10 border border-purple-500/30 text-purple-600 rounded hover:bg-purple-600 hover:text-white transition-all font-bold cursor-pointer"
          >
            <ArrowLeft size={14} />
            EXIT TO OVERVIEW
          </button>
          <span className="text-slate-400">ACTIVE MISSION: <strong className="text-purple-400 px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20">{activeMissionId}</strong></span>
          <span className="text-slate-400">UNIT ID: <strong className="text-cyan-400">GT-402-TURBINE</strong></span>
          <span className="text-slate-400">CAD VIEW: <strong className="text-emerald-500">2D CROSS-SECTION</strong></span>
        </div>

        <div className="flex items-center gap-6 text-[11px] text-slate-400">
          <div className="flex items-center gap-2">
            <Clock size={12} className="text-purple-500" />
            <span>{utcTime || 'SYS UTC CLOCK'}</span>
          </div>
          <div>
            COORDS: <span className="text-slate-300 font-bold">X:{mouseCoords.x} Y:{mouseCoords.y}</span>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT WORKSPACE GRID */}
      <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-[1700px] w-full mx-auto">
        {/* LEFT COLUMN: Interactive 2D/3D Diagram & Live Telemetry Gauges */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Visual Assembly Card */}
          <div className={`p-6 rounded-xl border relative overflow-hidden ${isCad ? 'bg-white border-slate-300 shadow-sm' : 'bg-[#11131c] border-[#222638]'}`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-purple-600">
                <Box size={16} className="text-cyan-400" />
                <span>3D DIGITAL TWIN MODEL // TURBOFAN ENGINE</span>
                <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/30">
                  REAL CAD .GLB
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* 2D / 3D Mode Switcher */}
                <div className="flex items-center p-1 rounded-lg bg-[#090a0f] border border-[#222638] font-mono text-[10px]">
                  <button
                    onClick={() => setViewMode('3d')}
                    className={`px-2.5 py-1 rounded font-bold transition-all cursor-pointer ${viewMode === '3d' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                  >
                    3D CAD MODEL
                  </button>
                  <button
                    onClick={() => setViewMode('2d')}
                    className={`px-2.5 py-1 rounded font-bold transition-all cursor-pointer ${viewMode === '2d' ? 'bg-cyan-500 text-black shadow' : 'text-slate-400 hover:text-white'}`}
                  >
                    2D BLUEPRINT
                  </button>
                </div>

                <span className={`px-2 py-0.5 rounded font-mono text-[10px] ${system.valves.bv302 === 'CLOSED' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse'}`}>
                  BV-302: {system.valves.bv302}
                </span>
              </div>
            </div>

            {/* View Mode Rendering: 3D CAD vs 2D Schematic */}
            {viewMode === '3d' ? (
              <div className="space-y-3">
                {/* 3D WebGL Canvas Component */}
                <Turbofan3DViewer
                  explodeAmount={explodeAmount}
                  onSelectPart={(partName, partNo) => {
                    setSelected3DPart(`${partName} (${partNo})`);
                    addLog(`Selected 3D Component: ${partName} [${partNo}]. S1000D AMM Manual module synchronized.`, 'info');
                    setActivePanelTab('manual');
                  }}
                />

                {/* Exploded View Control Bar */}
                <div className="p-3 rounded-xl bg-[#090a0f] border border-[#222638] flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-purple-400 font-bold uppercase">💥 EXPLODED VIEW CONTROL:</span>
                    <span className="text-cyan-400 font-bold">{Math.round(explodeAmount * 100)}%</span>
                  </div>

                  <div className="flex-1 w-full sm:w-auto max-w-xs flex items-center gap-3">
                    <span className="text-[10px] text-slate-400">ASSEMBLED</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={explodeAmount}
                      onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                      className="w-full accent-purple-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                    />
                    <span className="text-[10px] text-slate-400">EXPLODED</span>
                  </div>

                  {selected3DPart && (
                    <div className="px-2.5 py-1 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold">
                      ACTIVE PART: {selected3DPart}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Render 2D Rotating Engineering Assembly SVG Component */
              <EngineeringAssembly className="my-4" speedMultiplier={currentTelemetry.rpm / 12000} />
            )}

            {/* Interactive Control Buttons below Assembly */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={handleRunDiagnostic}
                disabled={system.isDiagnosticRunning || checklist[0].isDone}
                className={`px-4 py-2.5 rounded-lg font-mono text-xs font-bold border transition-all flex items-center justify-center gap-2 ${
                  checklist[0].isDone
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 cursor-default'
                    : 'bg-purple-600 hover:bg-purple-700 text-white border-purple-500 shadow-md cursor-pointer'
                }`}
              >
                <Cpu size={14} />
                {checklist[0].isDone ? 'DIAGNOSTIC COMPLETE ✓' : '1. RUN DIAGNOSTIC'}
              </button>

              <button
                onClick={handleToggleValve}
                className={`px-4 py-2.5 rounded-lg font-mono text-xs font-bold border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  system.valves.bv302 === 'CLOSED'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                    : 'bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/40 text-amber-500'
                }`}
              >
                <RefreshCw size={14} />
                2. TOGGLE BV-302 [{system.valves.bv302}]
              </button>

              <button
                onClick={handleTogglePump}
                className={`px-4 py-2.5 rounded-lg font-mono text-xs font-bold border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  system.pumps.bp201 === 'ON'
                    ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-500'
                    : 'bg-red-500/10 hover:bg-red-500/20 border-red-500/40 text-red-500'
                }`}
              >
                <Activity size={14} />
                3. CYCLE BP-201 PUMP [{system.pumps.bp201}]
              </button>
            </div>
          </div>

          {/* Real-time Oscilloscope Telemetry Panel */}
          <div className={`p-6 rounded-xl border ${isCad ? 'bg-white border-slate-300 shadow-sm' : 'bg-[#11131c] border-[#222638]'}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-slate-400 uppercase">
                <Activity size={16} className="text-cyan-500" />
                LIVE TELEMETRY STREAM & READINGS
              </div>
              <span className="font-mono text-[10px] text-slate-500">REFRESH RATE: 800ms</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3 rounded bg-slate-100 dark:bg-[#090a0f] border border-slate-200 dark:border-[#222638]">
                <div className="text-[10px] font-mono text-slate-400">BOOST PRESSURE</div>
                <div className={`text-xl font-mono font-bold ${currentTelemetry.pressure >= 45 ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {currentTelemetry.pressure} <span className="text-xs font-normal">PSI</span>
                </div>
              </div>

              <div className="p-3 rounded bg-slate-100 dark:bg-[#090a0f] border border-slate-200 dark:border-[#222638]">
                <div className="text-[10px] font-mono text-slate-400">FUEL FLOW RATE</div>
                <div className={`text-xl font-mono font-bold ${currentTelemetry.fuelFlow >= 1.7 ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {currentTelemetry.fuelFlow} <span className="text-xs font-normal">kg/s</span>
                </div>
              </div>

              <div className="p-3 rounded bg-slate-100 dark:bg-[#090a0f] border border-slate-200 dark:border-[#222638]">
                <div className="text-[10px] font-mono text-slate-400">CORE TEMPERATURE</div>
                <div className={`text-xl font-mono font-bold ${currentTelemetry.coreTemp >= 750 ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {currentTelemetry.coreTemp} <span className="text-xs font-normal">°C</span>
                </div>
              </div>

              <div className="p-3 rounded bg-slate-100 dark:bg-[#090a0f] border border-slate-200 dark:border-[#222638]">
                <div className="text-[10px] font-mono text-slate-400">ROTOR SPEED</div>
                <div className="text-xl font-mono font-bold text-purple-500">
                  {currentTelemetry.rpm} <span className="text-xs font-normal">RPM</span>
                </div>
              </div>
            </div>
          </div>

          {/* Terminal STDOUT Log Stream */}
          <TerminalLog logs={system.logs} />
        </div>

        {/* RIGHT COLUMN: Interactive Checklist & Manual Tabs */}
        <div className="space-y-6">
          <div className={`p-6 rounded-xl border flex flex-col h-full ${isCad ? 'bg-white border-slate-300 shadow-sm' : 'bg-[#11131c] border-[#222638]'}`}>
            {/* Tab selection */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 pb-3 mb-4 gap-2">
              <button
                onClick={() => setActivePanelTab('checklist')}
                className={`flex-1 py-2 font-mono text-xs font-bold rounded flex items-center justify-center gap-2 transition-all ${
                  activePanelTab === 'checklist'
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <CheckCircle2 size={14} />
                CHECKLIST
              </button>
              <button
                onClick={() => {
                  setActivePanelTab('manual');
                  if (!checklist[1].isDone) markChecklistStepDone('read-manual');
                }}
                className={`flex-1 py-2 font-mono text-xs font-bold rounded flex items-center justify-center gap-2 transition-all ${
                  activePanelTab === 'manual'
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookOpen size={14} />
                MANUAL EWS-402
              </button>
            </div>

            {/* Checklist Tab View */}
            {activePanelTab === 'checklist' ? (
              <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                {checklist.map((step, idx) => (
                  <div
                    key={step.id}
                    className={`p-3 rounded-lg border transition-all ${
                      step.isDone
                        ? 'bg-emerald-500/5 border-emerald-500/30'
                        : idx === system.activeChecklistIndex
                        ? 'bg-purple-500/10 border-purple-500'
                        : 'bg-slate-500/5 border-slate-200 dark:border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className={`mt-0.5 font-mono text-xs font-bold ${step.isDone ? 'text-emerald-500' : 'text-purple-500'}`}>
                        {step.isDone ? '✓' : `[0${idx + 1}]`}
                      </span>
                      <div className="flex-1">
                        <div className={`font-mono text-xs font-bold ${step.isDone ? 'text-emerald-500' : 'text-slate-200 dark:text-white'}`}>
                          {step.label}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1 leading-snug">
                          {step.description}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Final Certification & Reset buttons */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <button
                    onClick={handleLockConsole}
                    disabled={system.isCompleted || !checklist[4].isDone}
                    className={`w-full py-3 rounded-lg font-mono text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      system.isCompleted
                        ? 'bg-emerald-500 text-white'
                        : checklist[4].isDone
                        ? 'bg-purple-600 hover:bg-purple-700 text-white cursor-pointer shadow-lg'
                        : 'bg-slate-300 dark:bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Lock size={14} />
                    {system.isCompleted ? 'CONSOLE SECURED & CERTIFIED ✓' : 'SECURE & LOCK CONSOLE'}
                  </button>

                  <button
                    onClick={handleResetSimulation}
                    className="w-full py-2 rounded-lg font-mono text-xs border border-slate-300 dark:border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw size={12} />
                    RESET WORKSPACE STATE
                  </button>
                </div>
              </div>
            ) : (
              /* Manual Document View */
              <div className="space-y-4 font-mono text-xs text-slate-300 leading-relaxed overflow-y-auto flex-1 pr-1">
                {liveManuals.length > 0 ? (
                  <div className="space-y-4">
                    <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded text-purple-300 font-bold flex items-center justify-between">
                      <span>DOCUMENT REF: {liveManuals[0].manual_code}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">DIRECTUS CMS LIVE</span>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-bold text-white uppercase text-sm border-b border-slate-700 pb-1">
                        {liveManuals[0].title}
                      </h4>
                      <div
                        className="text-slate-300 leading-relaxed space-y-2"
                        dangerouslySetInnerHTML={{ __html: liveManuals[0].procedure_steps }}
                      />
                    </div>

                    {liveManuals[0].safety_warning && (
                      <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded text-amber-300 font-bold text-[11px]">
                        {liveManuals[0].safety_warning}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded text-purple-300 font-bold">
                      DOCUMENT REF: EWS-T-GT-402 // REV 4.2
                    </div>
                    <p>
                      Under high load operations (12,000+ RPM), unexpected drops in fuel boost line pressure below 30 PSI indicate fluid bypassing through <strong>Solenoid Valve BV-302</strong>.
                    </p>
                  </div>
                )}

                <div className="p-3 bg-slate-900 border border-slate-800 rounded text-[11px] text-slate-400">
                  AI ASSISTANT TIP: Directus S1000D Data Modules connected live to Workspace.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
