import React, { useState, useEffect } from 'react';

const BOOT_SEQUENCE = [
  { text: 'INITIALIZING X2-iDoc ENGINEERING WORKSPACE...', delay: 200 },
  { text: 'Loading Engineering CAD Blueprint Engine...', delay: 600 },
  { text: 'Mapping Interactive IETM Subsystems...', delay: 1100 },
  { text: 'Establishing AI Diagnostic Pipeline (@google/genai)...', delay: 1600 },
  { text: 'Connecting High-Pressure Telemetry Streams...', delay: 2100 },
  { text: '', delay: 2500 },
  { text: 'SYSTEM STATUS: OPERATIONAL [100% UNIFIED]', delay: 2800, accent: true },
];

interface EntryTerminalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function EntryTerminal({ isOpen, onClose }: EntryTerminalProps) {
  const [visibleLines, setVisibleLines] = useState<number[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen || !isMounted) return;

    setVisibleLines([]);
    const timers: ReturnType<typeof setTimeout>[] = [];

    BOOT_SEQUENCE.forEach((line, index) => {
      const t = setTimeout(() => {
        setVisibleLines(prev => [...prev, index]);
      }, line.delay);
      timers.push(t);
    });

    return () => timers.forEach(clearTimeout);
  }, [isOpen, isMounted]);

  if (!isOpen || !isMounted) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#090a0f]/95 backdrop-blur-md flex items-center justify-center p-4 select-none"
      aria-label="System Initializing Modal"
    >
      {/* Engineering background grid ticks */}
      <div className="absolute inset-0 engineering-grid opacity-30 pointer-events-none" />

      {/* Terminal Box Container */}
      <div className="relative w-full max-w-2xl border border-purple-500/30 bg-[#11131c] rounded-xl p-6 sm:p-8 shadow-2xl overflow-hidden">
        {/* Crosshair accents */}
        <span className="absolute top-2 left-2 text-purple-400 font-mono text-xs opacity-60">┌</span>
        <span className="absolute top-2 right-2 text-purple-400 font-mono text-xs opacity-60">┐</span>
        <span className="absolute bottom-2 left-2 text-purple-400 font-mono text-xs opacity-60">└</span>
        <span className="absolute bottom-2 right-2 text-purple-400 font-mono text-xs opacity-60">┘</span>

        {/* Top bar with close option */}
        <div className="flex items-center justify-between pb-4 border-b border-[#222638] mb-6">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-xs text-slate-300 tracking-widest uppercase font-bold">
              X2-iDoc / CAD ENTRY TERMINAL
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white font-mono text-xs px-2 py-1 bg-[#222638] rounded hover:bg-purple-600 transition-colors"
          >
            ESC / CLOSE [✕]
          </button>
        </div>

        {/* Terminal Line Output */}
        <div className="space-y-3 min-h-[220px] font-mono text-xs sm:text-sm">
          {BOOT_SEQUENCE.map((line, index) => (
            <div
              key={index}
              className="transition-all duration-300"
              style={{
                opacity: visibleLines.includes(index) ? 1 : 0,
                transform: visibleLines.includes(index) ? 'translateX(0)' : 'translateX(-8px)',
                color: line.accent ? '#10b981' : line.text === '' ? 'transparent' : '#cbd5e1',
                fontWeight: line.accent ? '700' : '400',
              }}
            >
              {line.text === '' ? '\u00A0' : (
                <div className="flex items-center gap-2">
                  {!line.accent && <span className="text-purple-400">&gt;</span>}
                  <span>{line.text}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Progress bar footer */}
        <div className="mt-6 pt-4 border-t border-[#222638] flex flex-col gap-2">
          <div className="flex items-center justify-between font-mono text-xs text-slate-400">
            <span>DIAGNOSTIC STATUS</span>
            <span className="text-emerald-400 font-bold">
              {Math.min(100, Math.round((visibleLines.length / BOOT_SEQUENCE.length) * 100))}%
            </span>
          </div>
          <div className="h-1.5 bg-[#222638] rounded-full overflow-hidden w-full">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-emerald-400 transition-all duration-500 ease-out"
              style={{
                width: `${Math.min(100, Math.round((visibleLines.length / BOOT_SEQUENCE.length) * 100))}%`,
              }}
            />
          </div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-mono text-xs font-bold rounded-lg transition-colors shadow-lg"
            >
              LAUNCH WORKSPACE ➔
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
