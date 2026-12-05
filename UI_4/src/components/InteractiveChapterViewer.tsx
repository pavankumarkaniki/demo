import React, { useState, useEffect } from 'react';
import { ArrowLeft, BookOpen, Layers, Cpu, Wrench, FileText, CheckCircle2, HelpCircle, ShieldAlert, Sparkles, Activity, Eye, Zap, Cog, Plane } from 'lucide-react';
import { ApplicationTheme } from '../types';
import { fetchChaptersFromDirectus, fetchManualsFromDirectus, DirectusChapter, DirectusManual } from '../services/directusService';

interface InteractiveChapterViewerProps {
  theme: ApplicationTheme;
  onBackToDashboard: () => void;
  onLaunchWorkspace: (missionId: string) => void;
}

export default function InteractiveChapterViewer({ theme, onBackToDashboard, onLaunchWorkspace }: InteractiveChapterViewerProps) {
  const isCad = theme === 'cad-paper';
  const [chapterData, setChapterData] = useState<DirectusChapter | null>(null);
  const [manualsData, setManualsData] = useState<DirectusManual[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Industry Track Toggle (Mechanical vs Aerospace)
  const [industryTrack, setIndustryTrack] = useState<'mech' | 'aero'>('mech');

  // Interactive Document Explorer State
  const [activeDocType, setActiveDocType] = useState<'omm' | 'spc' | 'wdm' | 'sm'>('omm');

  // Lifecycle Slider State (0 to 3)
  const [lifecycleStep, setLifecycleStep] = useState<number>(3);

  // Scenario Challenge State
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState<boolean>(false);

  useEffect(() => {
    Promise.all([fetchChaptersFromDirectus(), fetchManualsFromDirectus()]).then(([chapters, manuals]) => {
      if (chapters.length > 0) {
        setChapterData(chapters[0]);
      }
      setManualsData(manuals);
      setLoading(false);
    });
  }, []);

  return (
    <div className={`min-h-screen pt-28 pb-16 transition-colors duration-300 ${isCad ? 'cad-grid-light text-slate-800' : 'bg-[#090a0f] text-slate-200'}`}>
      <div className="max-w-7xl mx-auto px-6 space-y-10">
        {/* HEADER & TRACK SWITCHER */}
        <div className={`p-6 sm:p-8 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl ${isCad ? 'bg-white border-slate-300' : 'bg-[#11131c] border-[#222638]'}`}>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <button
                onClick={onBackToDashboard}
                className="flex items-center gap-1.5 px-3 py-1 bg-purple-600/10 border border-purple-500/30 text-purple-600 rounded hover:bg-purple-600 hover:text-white transition-all font-mono text-xs font-bold cursor-pointer"
              >
                <ArrowLeft size={14} />
                STUDENT DASHBOARD
              </button>
              <span className="font-mono text-xs text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                DIRECTUS CMS LIVE CONNECTED
              </span>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <span className="px-2.5 py-1 rounded bg-purple-500/20 text-purple-300 font-mono text-xs font-bold border border-purple-500/30">
                {chapterData?.chapter_code || 'Chapter 01'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
                {chapterData?.title || 'Introduction to Technical Documentation'}
              </h1>
            </div>
          </div>

          {/* MULTI-INDUSTRY SECTOR BADGES BANNER */}
          <div className="flex flex-wrap items-center gap-2 p-2 rounded-xl bg-[#090a0f] border border-[#222638] font-mono text-[11px]">
            <span className="text-slate-400 font-bold px-2">TARGET INDUSTRIES:</span>
            <span className="px-2.5 py-1 rounded bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">🚜 HEAVY MACHINERY (Caterpillar/JCB)</span>
            <span className="px-2.5 py-1 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">⚡ POWER PLANTS (Siemens Energy/GE)</span>
            <span className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">🚗 AUTOMOTIVE (Bosch/Cummins)</span>
            <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">🏭 INDUSTRIAL AUTOMATION & CNC</span>
            <span className="px-2.5 py-1 rounded bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30">🚢 MARINE & NAVAL</span>
            <span className="px-2.5 py-1 rounded bg-pink-500/20 text-pink-300 font-bold border border-pink-500/30">✈️ AEROSPACE & DEFENSE</span>
          </div>
        </div>

        {/* SECTION 1: VISUAL LESSON BRIEFING CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs">
          <div className={`p-4 rounded-xl border flex items-center gap-3 shadow-lg ${isCad ? 'bg-white border-slate-300' : 'bg-[#11131c] border-purple-500/30'}`}>
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0 border border-purple-500/30">
              <ShieldAlert size={20} />
            </div>
            <div>
              <div className="font-bold text-white uppercase">01 // ROLE OF TECH PUBS</div>
              <div className="text-[11px] text-slate-400">Bridges CAD Design to Field Repairs</div>
            </div>
          </div>

          <div className={`p-4 rounded-xl border flex items-center gap-3 shadow-lg ${isCad ? 'bg-white border-slate-300' : 'bg-[#11131c] border-cyan-500/30'}`}>
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0 border border-cyan-500/30">
              <FileText size={20} />
            </div>
            <div>
              <div className="font-bold text-white uppercase">02 // 5 MANUAL TYPES</div>
              <div className="text-[11px] text-slate-400">O&MM, AMM, IPC, WDM, CMM</div>
            </div>
          </div>

          <div className={`p-4 rounded-xl border flex items-center gap-3 shadow-lg ${isCad ? 'bg-white border-slate-300' : 'bg-[#11131c] border-amber-500/30'}`}>
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
              <Activity size={20} />
            </div>
            <div>
              <div className="font-bold text-white uppercase">03 // CAD TO FIELD FLOW</div>
              <div className="text-[11px] text-slate-400">Full Documentation Lifecycle</div>
            </div>
          </div>

          <div className={`p-4 rounded-xl border flex items-center gap-3 shadow-lg ${isCad ? 'bg-white border-slate-300' : 'bg-[#11131c] border-emerald-500/30'}`}>
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div className="font-bold text-white uppercase">04 // SAFETY RULES</div>
              <div className="text-[11px] text-slate-400">DANGER, WARNING, CAUTION</div>
            </div>
          </div>
        </div>

        {/* SECTION 2: INTERACTIVE DOCUMENT TYPE EXPLORER */}
        <div className={`p-6 sm:p-8 rounded-2xl border space-y-6 shadow-2xl ${isCad ? 'bg-white border-slate-300' : 'bg-[#11131c] border-[#222638]'}`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#222638] pb-4">
            <div>
              <span className="font-mono text-xs text-purple-400 font-bold uppercase tracking-widest">INTERACTIVE EXPLORER</span>
              <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
                {industryTrack === 'mech' ? <Cog className="text-cyan-400" size={24} /> : <Plane className="text-purple-400" size={24} />}
                Major Technical Manual Types ({industryTrack === 'mech' ? 'Mechanical Engineering' : 'Aerospace Engineering'})
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-400">Click tabs below to inspect real manual samples</span>
          </div>

          {/* Document Type Tabs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
            <button
              onClick={() => setActiveDocType('omm')}
              className={`p-3 rounded-xl border font-bold text-left transition-all cursor-pointer ${
                activeDocType === 'omm'
                  ? 'border-purple-500 bg-purple-500/10 text-purple-300 shadow-lg'
                  : 'border-[#222638] bg-[#090a0f] text-slate-400 hover:text-slate-200'
              }`}
            >
              <div>{industryTrack === 'mech' ? 'O&MM' : 'AMM'}</div>
              <div className="text-[10px] font-normal text-slate-400">Line Maintenance</div>
            </button>

            <button
              onClick={() => setActiveDocType('spc')}
              className={`p-3 rounded-xl border font-bold text-left transition-all cursor-pointer ${
                activeDocType === 'spc'
                  ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300 shadow-lg'
                  : 'border-[#222638] bg-[#090a0f] text-slate-400 hover:text-slate-200'
              }`}
            >
              <div>{industryTrack === 'mech' ? 'SPC' : 'IPC'}</div>
              <div className="text-[10px] font-normal text-slate-400">Parts & Exploded Views</div>
            </button>

            <button
              onClick={() => setActiveDocType('wdm')}
              className={`p-3 rounded-xl border font-bold text-left transition-all cursor-pointer ${
                activeDocType === 'wdm'
                  ? 'border-amber-500 bg-amber-500/10 text-amber-300 shadow-lg'
                  : 'border-[#222638] bg-[#090a0f] text-slate-400 hover:text-slate-200'
              }`}
            >
              <div>WDM</div>
              <div className="text-[10px] font-normal text-slate-400">Wiring & Panels</div>
            </button>

            <button
              onClick={() => setActiveDocType('sm')}
              className={`p-3 rounded-xl border font-bold text-left transition-all cursor-pointer ${
                activeDocType === 'sm'
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300 shadow-lg'
                  : 'border-[#222638] bg-[#090a0f] text-slate-400 hover:text-slate-200'
              }`}
            >
              <div>{industryTrack === 'mech' ? 'Service Manual' : 'CMM'}</div>
              <div className="text-[10px] font-normal text-slate-400">Workshop Overhaul</div>
            </button>
          </div>

          {/* Interactive Document Preview Box */}
          <div className="p-6 rounded-xl bg-[#090a0f] border border-[#222638] font-mono text-xs space-y-4 shadow-inner">
            {/* Find matching manual from Directus fetched manualsData */}
            {(() => {
              const currentManual = manualsData.find(m => {
                if (activeDocType === 'omm') return m.manual_type === 'AMM';
                if (activeDocType === 'spc') return m.manual_type === 'IPC';
                if (activeDocType === 'wdm') return m.manual_type === 'WDM';
                return m.manual_type === 'AMM';
              });

              if (currentManual) {
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222638] pb-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
                          LIVE DIRECTUS MANUAL: {currentManual.manual_code}
                        </span>
                        <span className="font-bold text-white text-sm">
                          {currentManual.title}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                        PART #: {currentManual.part_number}
                      </span>
                    </div>

                    <div
                      className={`text-slate-300 text-xs leading-relaxed space-y-2 font-mono ${isCad ? 'text-slate-700' : 'text-slate-300'}`}
                      dangerouslySetInnerHTML={{ __html: currentManual.procedure_steps }}
                    />

                    {currentManual.safety_warning && (
                      <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] flex items-center gap-2.5 font-bold">
                        <ShieldAlert size={18} className="shrink-0 text-amber-400" />
                        <span>{currentManual.safety_warning}</span>
                      </div>
                    )}
                  </div>
                );
              }

              // Fallback preview
              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-purple-400 border-b border-[#222638] pb-2">
                    <span className="font-bold">
                      DOCUMENT SAMPLE: {industryTrack === 'mech' ? 'O&MM-28-10 (Industrial Fuel Pump Maintenance)' : 'AMM 28-20-01 (Turbofan Fuel System Line Maintenance)'}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20">PROCEDURAL MANUAL</span>
                  </div>
                  <p className="text-slate-300">
                    Step 1: De-energize aircraft fuel boost pump relay. Open Solenoid Valve BV-302 to bleed residual fuel line pressure below 5 PSI.
                  </p>
                </div>
              );
            })()}
          </div>
        </div>

        {/* SECTION 3: INTERACTIVE LIFECYCLE SLIDER */}
        <div className={`p-6 sm:p-8 rounded-2xl border space-y-6 shadow-xl ${isCad ? 'bg-white border-slate-300' : 'bg-[#11131c] border-[#222638]'}`}>
          <div className="space-y-1">
            <span className="font-mono text-xs text-purple-400 font-bold uppercase tracking-widest">INTERACTIVE LIFECYCLE TIMELINE</span>
            <h2 className="text-xl font-display font-bold text-white">
              How CAD Models Turn Into Field Maintenance Manuals
            </h2>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-2 font-mono text-center text-xs">
              <button onClick={() => setLifecycleStep(0)} className={`p-2.5 rounded-lg border transition-all cursor-pointer ${lifecycleStep === 0 ? 'bg-purple-600 text-white font-bold' : 'bg-[#090a0f] text-slate-400 border-[#222638]'}`}>01 DESIGN (CAD)</button>
              <button onClick={() => setLifecycleStep(1)} className={`p-2.5 rounded-lg border transition-all cursor-pointer ${lifecycleStep === 1 ? 'bg-purple-600 text-white font-bold' : 'bg-[#090a0f] text-slate-400 border-[#222638]'}`}>02 ANALYSIS (FEA)</button>
              <button onClick={() => setLifecycleStep(2)} className={`p-2.5 rounded-lg border transition-all cursor-pointer ${lifecycleStep === 2 ? 'bg-purple-600 text-white font-bold' : 'bg-[#090a0f] text-slate-400 border-[#222638]'}`}>03 MFG (CNC)</button>
              <button onClick={() => setLifecycleStep(3)} className={`p-2.5 rounded-lg border transition-all cursor-pointer ${lifecycleStep === 3 ? 'bg-purple-600 text-white font-bold' : 'bg-[#090a0f] text-slate-400 border-[#222638]'}`}>04 TECH PUBS (IETM)</button>
            </div>

            <div className="p-4 rounded-xl bg-[#090a0f] border border-[#222638] font-mono text-xs space-y-2">
              {lifecycleStep === 0 && <p className="text-slate-300">01 DESIGN: Engineer creates 3D CAD assembly model in SolidWorks/CATIA.</p>}
              {lifecycleStep === 1 && <p className="text-slate-300">02 ANALYSIS: Computer FEA solver verifies thermal stress and airflow limits.</p>}
              {lifecycleStep === 2 && <p className="text-slate-300">03 MANUFACTURING: Factory machines the casing on 5-axis CNC line.</p>}
              {lifecycleStep === 3 && <p className="text-purple-300 font-bold">04 TECHNICAL PUBLICATIONS: 3D CAD model is converted into S1000D 2D exploded vector illustrations & interactive maintenance manuals for field engineers!</p>}
            </div>
          </div>
        </div>

        {/* SECTION 4: MINI DIAGNOSTIC SCENARIO QUIZ */}
        <div className={`p-6 sm:p-8 rounded-2xl border space-y-6 shadow-xl ${isCad ? 'bg-white border-slate-300' : 'bg-[#11131c] border-[#222638]'}`}>
          <div className="space-y-1">
            <span className="font-mono text-xs text-emerald-400 font-bold uppercase tracking-widest">CHAPTER 01 KNOWLEDGE CHECK</span>
            <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
              {industryTrack === 'mech' ? <Cog size={20} className="text-cyan-400" /> : <Plane size={20} className="text-purple-400" />}
              Real-World Diagnostic Challenge ({industryTrack === 'mech' ? 'Mechanical Engineering Scenario' : 'Aerospace Engineering Scenario'})
            </h2>
          </div>

          <div className="p-4 rounded-xl bg-[#090a0f] border border-[#222638] space-y-4 font-mono text-xs">
            <p className="text-slate-200">
              {industryTrack === 'mech'
                ? 'Scenario: An industrial gas turbine at a power station experiences a sudden pressure drop in fuel line BV-302. You need to find the exact part number for the replacement O-ring seal. Which technical publication do you open?'
                : 'Scenario: A turbofan engine fuel boost pump fails pre-flight diagnostic check. You need the step-by-step fault isolation tree to troubleshoot the relay. Which manual do you open?'}
            </p>

            <div className="space-y-2">
              {['Option A: Spare Parts Catalog / IPC', 'Option B: Aircraft / Equipment Maintenance Manual (AMM/O&MM)', 'Option C: CAD SolidWorks Model'].map((option) => (
                <button
                  key={option}
                  onClick={() => setSelectedAnswer(option)}
                  className={`w-full p-3 rounded-lg border text-left transition-all cursor-pointer ${
                    selectedAnswer === option
                      ? 'border-purple-500 bg-purple-500/20 text-white font-bold'
                      : 'border-[#222638] bg-[#11131c] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            {selectedAnswer && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center justify-between">
                <span>✓ Great choice! Technical documentation guides real field engineers in isolating issues quickly.</span>
                <button
                  onClick={() => onLaunchWorkspace('TP-401')}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded cursor-pointer"
                >
                  LAUNCH WORKSPACE WORKFLOW ➔
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
