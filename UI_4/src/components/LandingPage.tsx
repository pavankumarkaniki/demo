// import React from 'react';
// import { Layers, Terminal, BookOpen, CheckCircle, Database, ShieldAlert, Wrench, Activity, Sparkles, FileText, CheckCircle2 } from 'lucide-react';
// import SystemDiagram from './SystemDiagram';
// import { ApplicationTheme } from '../types';
 
// interface LandingPageProps {
//   theme: ApplicationTheme;
//   onOpenTerminal: () => void;
// }

// export default function LandingPage({ theme, onOpenTerminal }: LandingPageProps) {
//   const isCad = theme === 'cad-paper';

//   return (
//     <div className={`min-h-screen pt-28 pb-16 transition-colors duration-300 ${isCad ? 'cad-grid-light text-slate-800' : 'bg-[#090a0f] text-slate-200'}`}>
//       {/* Decorative CAD Crosshairs */}
//       <div className="fixed top-20 left-6 font-mono text-xs opacity-30 select-none pointer-events-none">+ CAD_REF: 00.12</div>
//       <div className="fixed top-20 right-6 font-mono text-xs opacity-30 select-none pointer-events-none">+ CAD_REF: 99.88</div>

//       <div className="max-w-7xl mx-auto px-6 space-y-20">
//         {/* HERO SECTION */}
//         <div className="text-center space-y-6 pt-10">
//           <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-600 font-mono text-xs font-semibold uppercase tracking-wider">
//             <Activity size={14} className="animate-pulse" />
//             Evolving Mechanical & Aerospace Engineers // Curriculum Gap Solution
//           </div>

//           <h1 className="text-4xl sm:text-6xl font-display font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
//             Bridging the Gap in <span className="text-purple-600">Technical Publications</span> for Future Engineers
//           </h1>

//           <p className={`text-base sm:text-xl max-w-3xl mx-auto font-sans leading-relaxed ${isCad ? 'text-slate-600' : 'text-slate-400'}`}>
//             Engineering curriculums teach CAD Design, Manufacturing, and Analysis — but skip <strong>Technical Publications & Operational Maintenance</strong> needed across Heavy Machinery, Energy Plants, Automotive Systems, Industrial Automation, Marine, and Aerospace.
//           </p>

//           <div className="p-4 max-w-3xl mx-auto rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 font-medium text-sm sm:text-base">
//             "X2-iDoc bridges this educational gap by preparing future engineers for the documentation, maintenance, and operational workflows that power modern engineering industries."
//           </div>

//         </div>

//         {/* THE FOUR CORE DISCIPLINES OF MODERN ENGINEERING */}
//         <div className="space-y-6 pt-6">
//           <div className="text-center space-y-3 max-w-3xl mx-auto">
//             <h2 className="text-3xl sm:text-4xl font-display font-bold">
//               The Four Core Disciplines of Modern Engineering
//             </h2>
//             <p className={`text-sm sm:text-base leading-relaxed ${isCad ? 'text-slate-600' : 'text-slate-400'}`}>
//               Engineering education traditionally emphasizes <strong>Design</strong>, <strong>Manufacturing</strong>, and <strong>Analysis</strong>. Modern engineering also depends on <strong>Technical Publications</strong> to ensure products can be operated, maintained, inspected, and supported throughout their lifecycle.
//             </p>
//           </div>

//           {/* Animated overview; deeper interactions belong inside student modules. */}
//           <SystemDiagram />
//         </div>

//         {/* WHAT YOU'LL EXPERIENCE */}
//         <div className="space-y-8 pt-8">
//           <div className="text-center space-y-3 max-w-2xl mx-auto">
//             <h2 className="text-3xl sm:text-4xl font-display font-bold">
//               What You'll Experience in X2-iDoc
//             </h2>
//             <p className={`text-sm ${isCad ? 'text-slate-600' : 'text-slate-400'}`}>
//               Hands-on interactive tools designed to teach students real maintenance and technical publication workflows.
//             </p>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {/* Experience 1: Interactive Manuals */}
//             <div className={`p-6 rounded-xl border transition-all hover:-translate-y-1 ${isCad ? 'bg-white border-slate-200 shadow-sm' : 'bg-[#11131c] border-[#222638]'}`}>
//               <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center mb-4">
//                 <BookOpen size={20} />
//               </div>
//               <h3 className="font-display font-bold text-lg mb-2">Interactive Manuals (IETM / S1000D)</h3>
//               <p className={`text-sm ${isCad ? 'text-slate-600' : 'text-slate-400'}`}>
//                 Learn industry standards like S1000D, AMM (Aircraft Maintenance Manual), and IPC (Illustrated Parts Catalog).
//               </p>
//             </div>

//             {/* Experience 2: Fault Diagnostics */}
//             <div className={`p-6 rounded-xl border transition-all hover:-translate-y-1 ${isCad ? 'bg-white border-slate-200 shadow-sm' : 'bg-[#11131c] border-[#222638]'}`}>
//               <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4">
//                 <ShieldAlert size={20} />
//               </div>
//               <h3 className="font-display font-bold text-lg mb-2">Fault Diagnostics & Sweeps</h3>
//               <p className={`text-sm ${isCad ? 'text-slate-600' : 'text-slate-400'}`}>
//                 Run system-wide diagnostic probes to isolate mechanical leaks, stuck valves, and pressure drops.
//               </p>
//             </div>

//             {/* Experience 3: Assembly Viewer */}
//             <div className={`p-6 rounded-xl border transition-all hover:-translate-y-1 ${isCad ? 'bg-white border-slate-200 shadow-sm' : 'bg-[#11131c] border-[#222638]'}`}>
//               <div className="w-10 h-10 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center mb-4">
//                 <Layers size={20} />
//               </div>
//               <h3 className="font-display font-bold text-lg mb-2">2D/3D Assembly Viewer</h3>
//               <p className={`text-sm ${isCad ? 'text-slate-600' : 'text-slate-400'}`}>
//                 Inspect rotating turbomachinery, compressors, and high-pressure combustor chambers in real time.
//               </p>
//             </div>

//             {/* Experience 4: Digital Checklists */}
//             <div className={`p-6 rounded-xl border transition-all hover:-translate-y-1 ${isCad ? 'bg-white border-slate-200 shadow-sm' : 'bg-[#11131c] border-[#222638]'}`}>
//               <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
//                 <CheckCircle2 size={20} />
//               </div>
//               <h3 className="font-display font-bold text-lg mb-2">Digital Operational Checklists</h3>
//               <p className={`text-sm ${isCad ? 'text-slate-600' : 'text-slate-400'}`}>
//                 Follow guided maintenance sequences, verify telemetry stabilization, and lock certified logs.
//               </p>
//             </div>

//             {/* Experience 5: Real Maintenance Workflow */}
//             <div className={`p-6 rounded-xl border transition-all hover:-translate-y-1 ${isCad ? 'bg-white border-slate-200 shadow-sm' : 'bg-[#11131c] border-[#222638]'}`}>
//               <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center mb-4">
//                 <Wrench size={20} />
//               </div>
//               <h3 className="font-display font-bold text-lg mb-2">Real Maintenance Workflow</h3>
//               <p className={`text-sm ${isCad ? 'text-slate-600' : 'text-slate-400'}`}>
//                 Experience exact field engineering procedures used by major aerospace and industrial OEMs.
//               </p>
//             </div>

//             {/* Experience 6: AI Assistance */}
//             <div className={`p-6 rounded-xl border transition-all hover:-translate-y-1 ${isCad ? 'bg-white border-slate-200 shadow-sm' : 'bg-[#11131c] border-[#222638]'}`}>
//               <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
//                 <Database size={20} />
//               </div>
//               <h3 className="font-display font-bold text-lg mb-2">AI Diagnostic Assistance</h3>
//               <p className={`text-sm ${isCad ? 'text-slate-600' : 'text-slate-400'}`}>
//                 Ask technical questions and get instant manual page references powered by Google GenAI.
//               </p>
//             </div>
//           </div>
//         </div>

//       </div>

//     </div>
//   );
// }



import {
  Layers,
  BookOpen,
  Database,
  ShieldAlert,
  Wrench,
  Activity,
  CheckCircle2,
} from 'lucide-react';

import SystemDiagram from './SystemDiagram';
import { ApplicationTheme } from '../types';
import './LandingPage.css';

interface LandingPageProps {
  theme: ApplicationTheme;
  onOpenTerminal: () => void;
}

export default function LandingPage({
  theme,
}: LandingPageProps) {
  const isCad = theme === 'cad-paper';

  const cardTheme = isCad
    ? 'bg-white border-slate-200 shadow-sm'
    : 'bg-[#11131c] border-[#222638]';

  const textTheme = isCad
    ? 'text-slate-600'
    : 'text-slate-400';

  return (
    <div
      className={`min-h-screen pt-28 pb-16 transition-colors duration-300 ${
        isCad
          ? 'cad-grid-light text-slate-800'
          : 'bg-[#090a0f] text-slate-200'
      }`}
    >
      {/* DECORATIVE CAD CROSSHAIRS */}

      <div className="fixed top-20 left-6 font-mono text-xs opacity-30 select-none pointer-events-none">
        + CAD_REF: 00.12
      </div>

      <div className="fixed top-20 right-6 font-mono text-xs opacity-30 select-none pointer-events-none">
        + CAD_REF: 99.88
      </div>

      <div className="max-w-7xl mx-auto px-6 space-y-20">

        {/* =================================
            HERO SECTION
        ================================= */}

        <section className="text-center space-y-6 pt-10">

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-600 font-mono text-xs font-semibold uppercase tracking-wider">

            <Activity size={14} className="animate-pulse" />

            Evolving Mechanical & Aerospace Engineers //
            Curriculum Gap Solution

          </div>

          {/* ANIMATED HEADING */}

          <h1 className="text-4xl sm:text-6xl font-display font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">

            Bridging the Gap in{' '}

            <span
              className="technical-publications"
              data-text="Technical Publications"
            >
              Technical Publications
            </span>

            {' '}for Future Engineers

          </h1>

          <p
            className={`text-base sm:text-xl max-w-3xl mx-auto font-sans leading-relaxed ${textTheme}`}
          >
            Engineering curriculums teach CAD Design, Manufacturing,
            and Analysis — but skip{' '}
            <strong>
              Technical Publications & Operational Maintenance
            </strong>{' '}
            needed across Heavy Machinery, Energy Plants, Automotive
            Systems, Industrial Automation, Marine, and Aerospace.
          </p>

          <div className="p-4 max-w-3xl mx-auto rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 font-medium text-sm sm:text-base">
            "X2-iDoc bridges this educational gap by preparing future
            engineers for the documentation, maintenance, and
            operational workflows that power modern engineering
            industries."
          </div>

        </section>

        {/* =================================
            FOUR CORE DISCIPLINES
        ================================= */}

        <section className="space-y-6 pt-6">

          <div className="text-center space-y-3 max-w-3xl mx-auto">

            <h2 className="text-3xl sm:text-4xl font-display font-bold">
              The Four Core Disciplines of Modern Engineering
            </h2>

            <p className={`text-sm sm:text-base leading-relaxed ${textTheme}`}>
              Engineering education traditionally emphasizes{' '}
              <strong>Design</strong>, <strong>Manufacturing</strong>,
              and <strong>Analysis</strong>. Modern engineering also
              depends on <strong>Technical Publications</strong> to
              ensure products can be operated, maintained, inspected,
              and supported throughout their lifecycle.
            </p>

          </div>

          {/* ENGINEERING SYSTEM DIAGRAM */}

          <SystemDiagram />

        </section>

        {/* =================================
            WHAT YOU'LL EXPERIENCE
        ================================= */}

        <section className="space-y-8 pt-8">

          <div className="text-center space-y-3 max-w-2xl mx-auto">

            <h2 className="text-3xl sm:text-4xl font-display font-bold">
              What You'll Experience in X2-iDoc
            </h2>

            <p className={`text-sm ${textTheme}`}>
              Hands-on interactive tools designed to teach students
              real maintenance and technical publication workflows.
            </p>

          </div>

          {/* EXPERIENCE CARDS */}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {/* CARD 1: INTERACTIVE MANUALS */}

            <div className={`experience-card ${cardTheme}`}>

              <div className="experience-card-content">

                <div className="experience-icon bg-purple-500/10 text-purple-500">
                  <BookOpen size={20} />
                </div>

                <h3 className="font-display font-bold text-lg mb-2">
                  Interactive Manuals (IETM / S1000D)
                </h3>

                <p className={`text-sm ${textTheme}`}>
                  Learn industry standards like S1000D, AMM
                  (Aircraft Maintenance Manual), and IPC
                  (Illustrated Parts Catalog).
                </p>

              </div>
            </div>

            {/* CARD 2: FAULT DIAGNOSTICS */}

            <div className={`experience-card ${cardTheme}`}>

              <div className="experience-card-content">

                <div className="experience-icon bg-amber-500/10 text-amber-500">
                  <ShieldAlert size={20} />
                </div>

                <h3 className="font-display font-bold text-lg mb-2">
                  Fault Diagnostics & Sweeps
                </h3>

                <p className={`text-sm ${textTheme}`}>
                  Run system-wide diagnostic probes to isolate
                  mechanical leaks, stuck valves, and pressure drops.
                </p>

              </div>
            </div>

            {/* CARD 3: ASSEMBLY VIEWER */}

            <div className={`experience-card ${cardTheme}`}>

              <div className="experience-card-content">

                <div className="experience-icon bg-cyan-500/10 text-cyan-500">
                  <Layers size={20} />
                </div>

                <h3 className="font-display font-bold text-lg mb-2">
                  2D/3D Assembly Viewer
                </h3>

                <p className={`text-sm ${textTheme}`}>
                  Inspect rotating turbomachinery, compressors, and
                  high-pressure combustor chambers in real time.
                </p>

              </div>
            </div>

            {/* CARD 4: DIGITAL CHECKLISTS */}

            <div className={`experience-card ${cardTheme}`}>

              <div className="experience-card-content">

                <div className="experience-icon bg-emerald-500/10 text-emerald-500">
                  <CheckCircle2 size={20} />
                </div>

                <h3 className="font-display font-bold text-lg mb-2">
                  Digital Operational Checklists
                </h3>

                <p className={`text-sm ${textTheme}`}>
                  Follow guided maintenance sequences, verify
                  telemetry stabilization, and lock certified logs.
                </p>

              </div>
            </div>

            {/* CARD 5: MAINTENANCE WORKFLOW */}

            <div className={`experience-card ${cardTheme}`}>

              <div className="experience-card-content">

                <div className="experience-icon bg-blue-500/10 text-blue-500">
                  <Wrench size={20} />
                </div>

                <h3 className="font-display font-bold text-lg mb-2">
                  Real Maintenance Workflow
                </h3>

                <p className={`text-sm ${textTheme}`}>
                  Experience exact field engineering procedures used
                  by major aerospace and industrial OEMs.
                </p>

              </div>
            </div>

            {/* CARD 6: AI ASSISTANCE */}

            <div className={`experience-card ${cardTheme}`}>

              <div className="experience-card-content">

                <div className="experience-icon bg-indigo-500/10 text-indigo-500">
                  <Database size={20} />
                </div>

                <h3 className="font-display font-bold text-lg mb-2">
                  AI Diagnostic Assistance
                </h3>

                <p className={`text-sm ${textTheme}`}>
                  Ask technical questions and get instant manual
                  page references powered by Google GenAI.
                </p>

              </div>
            </div>

          </div>

        </section>

      </div>
    </div>
  );
}
