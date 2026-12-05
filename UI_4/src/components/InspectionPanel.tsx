import React from 'react';
import { X, CheckCircle2, Play, Rocket, ShieldAlert, Cpu, Layers, BookOpen, Clock, Activity, Check } from 'lucide-react';
import { ApplicationTheme } from '../types';

export interface MissionData {
  pillarId: 'design' | 'mfg' | 'analysis' | 'techpubs';
  missionId: string;
  pillarTitle: string;
  disciplineCategory: string;
  status: 'Complete' | 'In Progress' | 'Unlocked' | 'Primary';
  readinessScore: number;
  briefing: string;
  knowledgeAreas: string[];
  industryTasks: string[];
  workspaceMission: string;
}

const PILLAR_MISSIONS: Record<string, MissionData> = {
  design: {
    pillarId: 'design',
    missionId: 'DES-101',
    pillarTitle: '01 // Design Discipline',
    disciplineCategory: 'CORE ENGINEERING DISCIPLINE',
    status: 'Complete',
    readinessScore: 100,
    briefing: 'Verify 3D turbomachinery rotor blade tip clearance and GD&T geometric tolerance stack-up before release.',
    knowledgeAreas: [
      'CAD 3D Parametric Modeling',
      'Engineering Drawing Standards',
      'Tolerance Stack-Up Calculation',
      'GD&T Geometric Dimensioning'
    ],
    industryTasks: [
      'Inspect rotor blade assembly gap',
      'Verify engineering revision control',
      'Validate CAD assembly interfaces'
    ],
    workspaceMission: 'Inspect turbine rotor blade clearance and CAD assembly specifications in 2D cross-section viewer.',
  },
  analysis: {
    pillarId: 'analysis',
    missionId: 'ANL-201',
    pillarTitle: '02 // Analysis Discipline',
    disciplineCategory: 'CORE ENGINEERING DISCIPLINE',
    status: 'In Progress',
    readinessScore: 85,
    briefing: 'Investigate FEA thermal stress distribution causing combustor basket micro-cracking under 14,000+ RPM load.',
    knowledgeAreas: [
      'CAE & FEA Structural Simulation',
      'Thermal Gradient Analysis',
      'CFD Fluid Flow Dynamics',
      'Fatigue Life & Fracture Mechanics'
    ],
    industryTasks: [
      'Run thermal FEA solver sweep',
      'Map combustor hot spot gradients',
      'Predict rotor fatigue cycle limits'
    ],
    workspaceMission: 'Analyze combustor basket thermal stress points causing fuel line pressure drop transients.',
  },
  mfg: {
    pillarId: 'mfg',
    missionId: 'MFG-301',
    pillarTitle: '03 // Manufacturing Discipline',
    disciplineCategory: 'CORE ENGINEERING DISCIPLINE',
    status: 'In Progress',
    readinessScore: 75,
    briefing: 'Validate 5-axis CNC machining toolpaths and material tolerances for high-pressure compressor housing.',
    knowledgeAreas: [
      'CAM & 5-Axis CNC Toolpaths',
      'Material Tolerance Limits',
      'Quality Inspection Protocols',
      'Production Assembly Line Setup'
    ],
    industryTasks: [
      'Verify CNC G-code toolpaths',
      'Measure casing wall thickness',
      'Inspect production surface finish'
    ],
    workspaceMission: 'Validate compressor casing machining tolerances and verify production readiness under load.',
  },
  techpubs: {
    pillarId: 'techpubs',
    missionId: 'TP-401',
    pillarTitle: '04 // Technical Publications',
    disciplineCategory: 'INDUSTRY ENGINEERING OPERATIONS',
    status: 'Primary',
    readinessScore: 95,
    briefing: 'Execute field engineering maintenance procedure to isolate fuel line leaks using interactive IETM manual S1000D.',
    knowledgeAreas: [
      'Interactive IETM & AMM Manuals',
      'Illustrated Parts Catalog (IPC)',
      'Fault Isolation Tree Logic',
      'S1000D / ATA iSpec 2200 Standards'
    ],
    industryTasks: [
      'Execute turbine fault isolation procedure',
      'Override solenoid valve BV-302',
      'Verify telemetry level stabilization'
    ],
    workspaceMission: 'Restore gas turbine fuel system boost pressure (45+ PSI) using interactive manual EWS-T-GT-402.',
  },
};

interface InspectionPanelProps {
  pillarId: 'design' | 'mfg' | 'analysis' | 'techpubs' | null;
  isOpen: boolean;
  onClose: () => void;
  onLaunchMission: (missionId: string) => void;
  theme: ApplicationTheme;
}

export default function InspectionPanel({
  pillarId,
  isOpen,
  onClose,
  onLaunchMission,
  theme,
}: InspectionPanelProps) {
  if (!isOpen || !pillarId || !PILLAR_MISSIONS[pillarId]) return null;

  const data = PILLAR_MISSIONS[pillarId];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm transition-all duration-300">
      {/* Click outside to close */}
      <div className="flex-1" onClick={onClose} />

      {/* Slide-over Inspection Console */}
      <div className="w-full max-w-lg bg-[#0c0e17] border-l border-[#222638] h-full flex flex-col shadow-2xl text-slate-200 overflow-hidden font-sans select-none animate-slide-in">
        {/* Header Bar */}
        <div className="p-6 border-b border-[#222638] flex items-center justify-between bg-[#11131c]">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-[10px] text-purple-400 font-bold uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
              ENGINEERING INSPECTION PANEL
            </div>
            <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
              {data.pillarTitle}
            </h2>
            <div className="font-mono text-[9px] text-slate-400">
              DISCIPLINE: <strong className="text-cyan-400">{data.disciplineCategory}</strong>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-[#222638] text-slate-400 hover:text-white hover:bg-purple-600 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Console Content (30-45 second quick briefing read) */}
        <div className="flex-1 p-6 space-y-6 overflow-y-auto font-sans text-xs sm:text-sm">
          {/* Mission & Readiness Badge */}
          <div className="p-4 rounded-xl bg-[#11131c] border border-[#222638] flex items-center justify-between">
            <div className="space-y-1">
              <div className="font-mono text-[10px] text-slate-400 uppercase">ASSIGNED MISSION ID</div>
              <div className="font-mono text-base font-bold text-purple-400 flex items-center gap-2">
                {data.missionId}
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  {data.status}
                </span>
              </div>
            </div>

            <div className="text-right space-y-1">
              <div className="font-mono text-[10px] text-slate-400 uppercase">READINESS SCORE</div>
              <div className="font-mono text-base font-bold text-emerald-400">
                {data.readinessScore}%
              </div>
            </div>
          </div>

          {/* 1. DISCIPLINE BRIEFING */}
          <div className="space-y-2">
            <div className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Activity size={12} className="text-purple-400" />
              1. DISCIPLINE BRIEFING
            </div>
            <p className="text-slate-300 leading-relaxed font-sans text-xs sm:text-sm bg-slate-900/60 p-3.5 rounded-lg border border-slate-800">
              {data.briefing}
            </p>
          </div>

          {/* 2. KNOWLEDGE AREAS */}
          <div className="space-y-2">
            <div className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <BookOpen size={12} className="text-cyan-400" />
              2. KNOWLEDGE AREAS
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-xs">
              {data.knowledgeAreas.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 rounded bg-[#11131c] border border-[#222638] text-slate-300">
                  <Check size={14} className="text-emerald-400 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 3. INDUSTRY TASKS */}
          <div className="space-y-2">
            <div className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Layers size={12} className="text-emerald-400" />
              3. INDUSTRY TASKS
            </div>
            <ul className="space-y-1.5 font-sans text-xs text-slate-300 pl-1">
              {data.industryTasks.map((task, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                  <span>{task}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. WORKSPACE MISSION BRIEF */}
          <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30 space-y-2">
            <div className="font-mono text-[10px] font-bold text-purple-300 uppercase tracking-widest flex items-center gap-1.5">
              <Rocket size={14} className="text-purple-400 animate-pulse" />
              4. WORKSPACE MISSION BRIEF
            </div>
            <p className="font-sans text-xs text-slate-200 leading-relaxed font-semibold">
              {data.workspaceMission}
            </p>
          </div>
        </div>

        {/* Footer CTA: LAUNCH MISSION */}
        <div className="p-6 border-t border-[#222638] bg-[#11131c]">
          <button
            onClick={() => onLaunchMission(data.missionId)}
            className="w-full py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold rounded-xl transition-all shadow-xl hover:shadow-purple-500/30 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Rocket size={16} />
            LAUNCH MISSION {data.missionId} ➔
          </button>
        </div>
      </div>
    </div>
  );
}