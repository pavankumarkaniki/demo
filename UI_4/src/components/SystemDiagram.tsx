import React, { useState, useEffect } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';

interface SystemDiagramProps {
  onOpenPillarPanel?: (pillarId: 'design' | 'mfg' | 'analysis' | 'techpubs') => void;
  onSequenceComplete?: () => void;
}

export default function SystemDiagram({ onOpenPillarPanel, onSequenceComplete }: SystemDiagramProps = {}) {
  // Progression Level:
  // 0 = Seed state, 1 = Design, 2 = Mfg, 3 = Analysis, 4 = Gap Scan, 5 = Technical Publications complete!
  const [pillarLevel, setPillarLevel] = useState<number>(0);
  const [hoveredPillar, setHoveredPillar] = useState<string | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);

  // Auto-play the Museum Story on mount for effortless understanding
  const handleAutoPlayDemo = () => {
    if (isAutoPlaying) return;
    setIsAutoPlaying(true);
    setPillarLevel(0);

    setTimeout(() => setPillarLevel(1), 600);
    setTimeout(() => setPillarLevel(2), 1400);
    setTimeout(() => setPillarLevel(3), 2200);
    setTimeout(() => setPillarLevel(4), 3000);
    setTimeout(() => {
      setPillarLevel(5);
      setIsAutoPlaying(false);
      if (onSequenceComplete) onSequenceComplete();
    }, 4200);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      handleAutoPlayDemo();
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleReset = () => {
    setPillarLevel(0);
    setIsAutoPlaying(false);
  };

  return (
    <div className="w-full bg-[#0c0e17] border border-[#222638] rounded-2xl p-6 sm:p-8 relative overflow-hidden select-none shadow-2xl">
      {/* Blueprint grid background */}
      <div className="absolute inset-0 engineering-grid opacity-20 pointer-events-none" />
      <div className="absolute inset-0 engineering-grid-fine opacity-15 pointer-events-none" />

      {/* Top Bar Indicators */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#222638] mb-6 z-10 relative">
        <div className="flex items-center gap-3 font-mono text-xs text-slate-300">
          <span className={`w-2.5 h-2.5 rounded-full ${pillarLevel === 5 ? 'bg-emerald-400 animate-pulse' : 'bg-purple-500 animate-ping'}`} />
          <span className="font-bold tracking-wider uppercase text-slate-200">
            PRODUCT LIFECYCLE // {pillarLevel === 5 ? 'FOUNDATION COMPLETE (4 DISCIPLINES CONNECTED)' : `STORY STEP ${Math.min(4, pillarLevel)}/4`}
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <button
            onClick={handleAutoPlayDemo}
            disabled={isAutoPlaying}
            className="px-3.5 py-1.5 rounded-lg border border-purple-500/40 bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 font-semibold flex items-center gap-2 transition-all cursor-pointer"
          >
            <Sparkles size={14} className={isAutoPlaying ? 'animate-spin' : ''} />
            {isAutoPlaying ? 'PLAYING STORY...' : 'REPLAY DISCOVERY'}
          </button>

          {pillarLevel > 0 && (
            <button
              onClick={handleReset}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white font-mono text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <RotateCcw size={12} />
              RESET
            </button>
          )}
        </div>
      </div>

      {/* Main SVG Schematic Canvas */}
      <svg
        viewBox="0 0 860 350"
        className="w-full h-auto text-slate-400 stroke-current fill-none transition-all duration-700"
        style={{ strokeWidth: '1.2px' }}
      >
        <defs>
          <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-purple" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-emerald" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* STEP 1+: Connection lines expanding outwards */}
        {pillarLevel >= 1 && (
          <g className="transition-all duration-700">
            <line x1="430" y1="60" x2="430" y2="125" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
            <line x1="115" y1="125" x2="745" y2="125" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
          </g>
        )}

        {/* Vertical drops into each pillar */}
        {pillarLevel >= 1 && <line x1="115" y1="125" x2="115" y2="160" stroke="#06b6d4" strokeWidth="2" className="animate-pulse" />}
        {pillarLevel >= 2 && <line x1="325" y1="125" x2="325" y2="160" stroke="#06b6d4" strokeWidth="2" className="animate-pulse" />}
        {pillarLevel >= 3 && <line x1="535" y1="125" x2="535" y2="160" stroke="#06b6d4" strokeWidth="2" className="animate-pulse" />}
        {pillarLevel >= 4 && <line x1="745" y1="125" x2="745" y2="160" stroke={pillarLevel === 5 ? '#8b5cf6' : '#ef4444'} strokeWidth="2" className="animate-pulse" />}

        {/* Active Animated Flow Signals */}
        {pillarLevel >= 1 && (
          <path d="M 430,60 L 430,125 L 115,125 L 115,160" stroke="#06b6d4" strokeWidth="2" strokeDasharray="60, 300" opacity="0.9">
            <animate attributeName="stroke-dashoffset" values="360;0" dur="2s" repeatCount="indefinite" />
          </path>
        )}
        {pillarLevel >= 2 && (
          <path d="M 430,60 L 430,125 L 325,125 L 325,160" stroke="#06b6d4" strokeWidth="2" strokeDasharray="60, 300" opacity="0.9">
            <animate attributeName="stroke-dashoffset" values="360;0" dur="2.4s" repeatCount="indefinite" />
          </path>
        )}
        {pillarLevel >= 3 && (
          <path d="M 430,60 L 430,125 L 535,125 L 535,160" stroke="#06b6d4" strokeWidth="2" strokeDasharray="60, 300" opacity="0.9">
            <animate attributeName="stroke-dashoffset" values="360;0" dur="2.2s" repeatCount="indefinite" />
          </path>
        )}
        {pillarLevel === 5 && (
          <path d="M 430,60 L 430,125 L 745,125 L 745,160" stroke="#8b5cf6" strokeWidth="2.5" strokeDasharray="60, 300" opacity="1" filter="url(#glow-purple)">
            <animate attributeName="stroke-dashoffset" values="360;0" dur="1.8s" repeatCount="indefinite" />
          </path>
        )}

        {/* STEP 0: CENTER NODE - PRODUCT LIFECYCLE ECOSYSTEM */}
        <g className="cursor-pointer" onClick={handleAutoPlayDemo}>
          <circle
            cx="430"
            cy="45"
            r="32"
            stroke={pillarLevel === 5 ? '#10b981' : '#8b5cf6'}
            strokeWidth="2.5"
            fill="rgba(9, 10, 15, 0.95)"
            filter={pillarLevel === 5 ? 'url(#glow-emerald)' : 'url(#glow-purple)'}
            className="transition-all duration-500"
          />
          <circle cx="430" cy="45" r="22" stroke="rgba(255,255,255,0.3)" strokeWidth="1" strokeDasharray="4, 2" />
          <circle cx="430" cy="45" r="10" fill={pillarLevel === 5 ? '#10b981' : '#8b5cf6'} opacity="0.6" />
          <path d="M422,45 L438,45 M430,37 L430,53" stroke="white" strokeWidth="2" />
          
          <text x="430" y="93" textAnchor="middle" className="font-mono text-[10px] fill-white tracking-widest font-bold">
            PRODUCT LIFECYCLE ECOSYSTEM
          </text>

          {pillarLevel === 5 && (
            <g className="transition-all duration-500">
              <rect x="295" y="102" width="270" height="18" rx="4" fill="rgba(9, 10, 15, 0.95)" stroke="#10b981" strokeWidth="1" />
              <text x="430" y="115" textAnchor="middle" className="font-mono text-[8.5px] fill-emerald-400 font-bold animate-pulse tracking-wide">
                FOUNDATION COMPLETE (4 DISCIPLINES CONNECTED)
              </text>
            </g>
          )}
        </g>

        {/* PILLAR 01 — DESIGN */}
        {pillarLevel >= 1 && (
          <g
            className="transition-all duration-500"
            onClick={() => onOpenPillarPanel?.('design')}
            onMouseEnter={() => onOpenPillarPanel && setHoveredPillar('design')}
            onMouseLeave={() => setHoveredPillar(null)}
          >
            <rect
              x="20"
              y="160"
              width="190"
              height={hoveredPillar === 'design' ? '125' : '95'}
              rx="8"
              stroke={hoveredPillar === 'design' ? '#06b6d4' : '#222638'}
              fill="rgba(17, 19, 28, 0.95)"
              strokeWidth={hoveredPillar === 'design' ? '2' : '1'}
              className="transition-all duration-300"
            />
            <rect x="20" y="160" width="190" height="4" fill="#06b6d4" rx="1" />
            <text x="32" y="180" className="font-mono text-[7.5px] fill-cyan-400 uppercase tracking-widest font-bold">01 // CORE DISCIPLINE</text>
            <text x="32" y="200" className="font-display text-[13px] fill-white font-bold uppercase tracking-wider">DESIGN</text>
            
            <g className="font-mono text-[8.5px] fill-slate-300">
              <text x="32" y="220">• CAD & 3D Models</text>
              <text x="32" y="234">• Engineering Drawings</text>
              {hoveredPillar === 'design' && (
                <>
                  <text x="32" y="248">• Tolerance Stack-up</text>
                  <text x="32" y="262">• GD&T Standards</text>
                </>
              )}
            </g>
          </g>
        )}

        {/* DISCIPLINE 02 — ANALYSIS */}
        {pillarLevel >= 2 && (
          <g
            className="transition-all duration-500"
            onClick={() => onOpenPillarPanel?.('analysis')}
            onMouseEnter={() => onOpenPillarPanel && setHoveredPillar('analysis')}
            onMouseLeave={() => setHoveredPillar(null)}
          >
            <rect
              x="230"
              y="160"
              width="190"
              height={hoveredPillar === 'analysis' ? '125' : '95'}
              rx="8"
              stroke={hoveredPillar === 'analysis' ? '#06b6d4' : '#222638'}
              fill="rgba(17, 19, 28, 0.95)"
              strokeWidth={hoveredPillar === 'analysis' ? '2' : '1'}
              className="transition-all duration-300"
            />
            <rect x="230" y="160" width="190" height="4" fill="#06b6d4" rx="1" />
            <text x="242" y="180" className="font-mono text-[7.5px] fill-cyan-400 uppercase tracking-widest font-bold">02 // CORE DISCIPLINE</text>
            <text x="242" y="200" className="font-display text-[13px] fill-white font-bold uppercase tracking-wider">ANALYSIS</text>

            <g className="font-mono text-[8.5px] fill-slate-300">
              <text x="242" y="220">• CAE & FEA Simulation</text>
              <text x="242" y="234">• Stress & Thermal Analysis</text>
              {hoveredPillar === 'analysis' && (
                <>
                  <text x="242" y="248">• CFD Flow Dynamics</text>
                  <text x="242" y="262">• Fatigue Life Checks</text>
                </>
              )}
            </g>
          </g>
        )}

        {/* DISCIPLINE 03 — MANUFACTURING */}
        {pillarLevel >= 3 && (
          <g
            className="transition-all duration-500"
            onClick={() => onOpenPillarPanel?.('mfg')}
            onMouseEnter={() => onOpenPillarPanel && setHoveredPillar('mfg')}
            onMouseLeave={() => setHoveredPillar(null)}
          >
            <rect
              x="440"
              y="160"
              width="190"
              height={hoveredPillar === 'mfg' ? '125' : '95'}
              rx="8"
              stroke={hoveredPillar === 'mfg' ? '#06b6d4' : '#222638'}
              fill="rgba(17, 19, 28, 0.95)"
              strokeWidth={hoveredPillar === 'mfg' ? '2' : '1'}
              className="transition-all duration-300"
            />
            <rect x="440" y="160" width="190" height="4" fill="#06b6d4" rx="1" />
            <text x="452" y="180" className="font-mono text-[7.5px] fill-cyan-400 uppercase tracking-widest font-bold">03 // CORE DISCIPLINE</text>
            <text x="452" y="200" className="font-display text-[13px] fill-white font-bold uppercase tracking-wider">MANUFACTURING</text>

            <g className="font-mono text-[8.5px] fill-slate-300">
              <text x="452" y="220">• CAM & CNC Production</text>
              <text x="452" y="234">• Material Tolerances</text>
              {hoveredPillar === 'mfg' && (
                <>
                  <text x="452" y="248">• Quality Inspection</text>
                  <text x="452" y="262">• Assembly Toolpaths</text>
                </>
              )}
            </g>
          </g>
        )}

        {/* PILLAR 04 — TECHNICAL PUBLICATIONS / GAP */}
        {pillarLevel >= 4 && (
          <g
            className="transition-all duration-500"
            onClick={() => onOpenPillarPanel?.('techpubs')}
            onMouseEnter={() => onOpenPillarPanel && setHoveredPillar('techpubs')}
            onMouseLeave={() => setHoveredPillar(null)}
          >
            <rect
              x="650"
              y="160"
              width="190"
              height={hoveredPillar === 'techpubs' || pillarLevel === 5 ? '125' : '95'}
              rx="8"
              stroke={pillarLevel === 5 ? '#8b5cf6' : '#ef4444'}
              strokeDasharray={pillarLevel === 4 ? '4, 4' : 'none'}
              fill={pillarLevel === 5 ? 'rgba(139, 92, 246, 0.12)' : 'rgba(239, 68, 68, 0.08)'}
              strokeWidth="2"
              filter={pillarLevel === 5 ? 'url(#glow-purple)' : 'none'}
              className="transition-all duration-500"
            />
            <rect
              x="650"
              y="160"
              width="190"
              height="4"
              fill={pillarLevel === 5 ? '#8b5cf6' : '#ef4444'}
              rx="1"
            />

            {pillarLevel === 5 ? (
              <g className="transition-all duration-500">
                <text x="662" y="180" className="font-mono text-[7.5px] fill-purple-400 uppercase tracking-wider font-bold">04 // INDUSTRY OPERATIONS</text>
                <text x="662" y="196" className="font-display text-[11px] fill-white font-bold uppercase tracking-wider">TECHNICAL PUBLICATIONS</text>
                <text x="662" y="208" className="font-mono text-[8.5px] fill-purple-300 font-semibold">Industry Operations</text>

                <g className="font-mono text-[8.5px] fill-slate-300">
                  <text x="662" y="224">• Interactive IETM & AMM</text>
                  <text x="662" y="236">• Fault Diagnostics & IPC</text>
                  {(hoveredPillar === 'techpubs' || pillarLevel === 5) && (
                    <>
                      <text x="662" y="248">• Maintenance Manuals</text>
                      <text x="662" y="260">• S1000D / ATA Standards</text>
                    </>
                  )}
                </g>
              </g>
            ) : (
              <g className="animate-pulse">
                <text x="662" y="180" className="font-mono text-[7.5px] fill-red-400 font-bold uppercase tracking-widest">SCANNING DOMAINS...</text>
                <text x="662" y="200" className="font-display text-[11px] fill-red-400 font-bold uppercase tracking-widest">DOMAIN MISSING ⚠️</text>
                <text x="662" y="218" className="font-mono text-[8.5px] fill-red-300">DISCOVERING PILLAR 04...</text>
              </g>
            )}
          </g>
        )}
      </svg>

      {/* Step 5 Single Sentence Takeaway */}
      {pillarLevel === 5 && (
        <div className="mt-6 p-4 rounded-xl bg-purple-500/10 border border-purple-500/30 text-center font-sans text-sm sm:text-base font-semibold text-purple-200">
          ✨ <span className="text-white">Every engineering product is designed, manufactured, analyzed, and ultimately operated through Technical Publications.</span>
        </div>
      )}
    </div>
  );
}
