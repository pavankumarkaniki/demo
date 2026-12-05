import React, { useEffect, useRef } from 'react';

interface LogEntry {
  timestamp: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'system';
}

interface TerminalLogProps {
  logs: LogEntry[];
  className?: string;
}

export default function TerminalLog({ logs, className = '' }: TerminalLogProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  const getTypeStyles = (type: LogEntry['type']) => {
    switch (type) {
      case 'warning':
        return 'text-red-400 font-semibold';
      case 'success':
        return 'text-emerald-400';
      case 'system':
        return 'text-cyan-400';
      default:
        return 'text-slate-300';
    }
  };

  return (
    <div className={`flex flex-col bg-[#090a0f] border border-[#222638] rounded-lg p-4 font-mono text-xs ${className}`}>
      {/* Terminal Title Header */}
      <div className="flex items-center justify-between border-b border-[#222638] pb-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">X2-TTY-STDOUT</span>
        </div>
        <span className="text-[9px] text-slate-500 font-mono">SYS-VER: 4.0.0-UNIFIED</span>
      </div>

      {/* Terminal Lines Container */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto space-y-1.5 min-h-[140px] max-h-[220px]"
      >
        {logs.map((log, index) => (
          <div key={index} className="flex items-start gap-2 leading-relaxed">
            <span className="text-slate-500 select-none">[{log.timestamp}]</span>
            <span className="text-slate-600 select-none">$</span>
            <span className={`flex-1 ${getTypeStyles(log.type)}`}>
              {log.message}
            </span>
          </div>
        ))}

        {logs.length === 0 && (
          <div className="text-slate-500 italic">No console logs recorded in active session.</div>
        )}
      </div>
    </div>
  );
}
