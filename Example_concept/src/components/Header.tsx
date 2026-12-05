import React, { useEffect, useRef, useState } from 'react';
import { Bell, Moon, Play, Pause, RotateCcw, Sun, Timer, Trophy, X } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  points: number;
  onAddPoints: (pts: number, toastMsg?: string) => void;
  onNavigateHome: () => void;
  onShowToast: (msg: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  points,
  onAddPoints,
  onNavigateHome,
  onShowToast,
}) => {
  const [openPopover, setOpenPopover] = useState<'pomodoro' | 'notifications' | null>(null);
  const [notificationsRead, setNotificationsRead] = useState(false);

  // Pomodoro state
  const [pomoMode, setPomoMode] = useState<'focus' | 'short' | 'long'>('focus');
  const [durations, setDurations] = useState({ focus: 25, short: 5, long: 15 });
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);

  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        window.clearInterval(id);
        setRunning(false);
        if (pomoMode === 'focus') {
          setCompletedSessions((s) => s + 1);
          onAddPoints(25, 'Focus session complete! +25 PTS');
        }
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, pomoMode, onAddPoints]);

  const formatClock = (sec: number) => {
    const safe = Math.max(0, sec);
    const m = String(Math.floor(safe / 60)).padStart(2, '0');
    const s = String(safe % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleModeChange = (mode: 'focus' | 'short' | 'long') => {
    soundEngine.playTabSwitch();
    setRunning(false);
    setPomoMode(mode);
    setSecondsLeft(durations[mode] * 60);
  };

  const handleDurationChange = (key: 'focus' | 'short' | 'long', val: string) => {
    const num = Math.max(1, parseInt(val, 10) || (key === 'focus' ? 25 : key === 'short' ? 5 : 15));
    const next = { ...durations, [key]: num };
    setDurations(next);
    if (!running && pomoMode === key) {
      setSecondsLeft(num * 60);
    }
  };

  const modeText = pomoMode === 'focus' ? 'FOCUS' : pomoMode === 'short' ? 'SHORT BREAK' : 'LONG BREAK';

  return (
    <header
      ref={headerRef}
      id="x2-brand-header"
      className="sticky top-0 z-40 w-full backdrop-blur-md border-b"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 90%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Exact X2-iDoc aspirella Logo */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className="flex items-center select-none shrink-0"
          aria-label="X2-iDoc Aspirella Home"
        >
          <img
            src="/assets/aistudio/x2-idoc-logo_befbe738.svg"
            alt="X2-iDoc Aspirella"
            className="h-12 sm:h-14 w-auto object-contain"
          />
        </a>

        {/* Right: Theme Toggle, POINTS Pill, Stopwatch, Notifications (3), Avatar */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            title="Toggle Light / Dark Theme"
            className="w-9 h-9 rounded-xl border flex items-center justify-center transition hover:border-purple-500"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div
            className="h-9 px-3 sm:px-3.5 rounded-xl border flex items-center gap-1.5 select-none"
            style={{ backgroundColor: '#FEF9E7', borderColor: '#F5DF9E', color: '#B45309' }}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="text-[11px] font-extrabold tracking-wide uppercase">POINTS</span>
            <span className="text-xs sm:text-sm font-extrabold ml-0.5 tabular-nums">{points}</span>
          </div>

          {/* Pomodoro Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setOpenPopover((p) => (p === 'pomodoro' ? null : 'pomodoro'));
              }}
              title="Focus Timer"
              className="w-9 h-9 rounded-xl border flex items-center justify-center transition hover:border-purple-500 text-purple-600"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <Timer className="w-4 h-4" />
            </button>

            {openPopover === 'pomodoro' && (
              <div
                className="absolute right-0 mt-2 w-80 sm:w-88 rounded-2xl border p-5 shadow-2xl z-50"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-main)',
                }}
              >
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-purple-500/12 text-purple-600 flex items-center justify-center">
                      <Timer className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold leading-tight">Pomodoro Technique</h4>
                      <p className="text-[11px] opacity-65">Stay focused. Achieve more.</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setOpenPopover(null)} className="p-1 rounded-lg opacity-60 hover:opacity-100">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl inner-tile border mb-4 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => handleModeChange('focus')}
                    className={`py-1.5 px-2 rounded-lg transition ${pomoMode === 'focus' ? 'bg-purple-600 text-white' : 'opacity-75 hover:opacity-100'}`}
                  >
                    Focus
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeChange('short')}
                    className={`py-1.5 px-2 rounded-lg transition ${pomoMode === 'short' ? 'bg-purple-600 text-white' : 'opacity-75 hover:opacity-100'}`}
                  >
                    Short Break
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeChange('long')}
                    className={`py-1.5 px-2 rounded-lg transition ${pomoMode === 'long' ? 'bg-purple-600 text-white' : 'opacity-75 hover:opacity-100'}`}
                  >
                    Long Break
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center mb-4">
                  <div>
                    <label className="text-[10px] font-bold opacity-65 block mb-1">Focus</label>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={durations.focus}
                      onChange={(e) => handleDurationChange('focus', e.target.value)}
                      className="w-full py-1.5 rounded-lg border text-center text-xs font-extrabold inner-tile"
                    />
                    <span className="text-[10px] opacity-55">min</span>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold opacity-65 block mb-1">Short Break</label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={durations.short}
                      onChange={(e) => handleDurationChange('short', e.target.value)}
                      className="w-full py-1.5 rounded-lg border text-center text-xs font-extrabold inner-tile"
                    />
                    <span className="text-[10px] opacity-55">min</span>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold opacity-65 block mb-1">Long Break</label>
                    <input
                      type="number"
                      min={5}
                      max={60}
                      value={durations.long}
                      onChange={(e) => handleDurationChange('long', e.target.value)}
                      className="w-full py-1.5 rounded-lg border text-center text-xs font-extrabold inner-tile"
                    />
                    <span className="text-[10px] opacity-55">min</span>
                  </div>
                </div>

                <div className="w-36 h-36 rounded-full border-4 border-purple-500/20 mx-auto flex flex-col items-center justify-center mb-4">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600">{modeText}</span>
                  <span className="text-2xl font-extrabold font-mono mt-0.5 tabular-nums">{formatClock(secondsLeft)}</span>
                  <span className="text-[9px] uppercase tracking-wider opacity-60 mt-1">READY WHEN YOU ARE</span>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setRunning((r) => !r);
                    }}
                    className="flex-1 btn-brand-primary py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{running ? 'Pause Timer' : pomoMode === 'focus' ? 'Start Focus' : 'Start Timer'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setRunning(false);
                      setSecondsLeft(durations[pomoMode] * 60);
                    }}
                    title="Reset Timer"
                    className="w-10 h-10 rounded-xl border inner-tile flex items-center justify-center hover:border-purple-500"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                <div className="pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center justify-between text-[11px] font-bold mb-2">
                    <span className="flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5 text-amber-500" /> Completed Focus Sessions
                    </span>
                    <span className="text-purple-600 font-extrabold">{completedSessions}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {Array.from({ length: 4 }, (_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 rounded-full ${i < completedSessions % 4 ? 'bg-purple-600' : 'bg-purple-500/15'}`}
                      />
                    ))}
                  </div>
                  <p className="text-[10px] opacity-60 mt-2">Complete 4 focus sessions to reach your next milestone.</p>
                </div>
              </div>
            )}
          </div>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setOpenPopover((p) => (p === 'notifications' ? null : 'notifications'));
              }}
              title="Notifications"
              className="w-9 h-9 rounded-xl border flex items-center justify-center transition hover:border-purple-500 relative"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-main)',
              }}
            >
              <Bell className="w-4 h-4" />
              {!notificationsRead && (
                <span className="-top-1.5 -right-1.5 absolute min-w-[18px] h-[18px] px-1 rounded-full bg-fuchsia-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow">
                  3
                </span>
              )}
            </button>

            {openPopover === 'notifications' && (
              <div
                className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border p-4 shadow-2xl z-50"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-main)',
                }}
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <h4 className="text-sm font-extrabold">Notifications</h4>
                    <p className="text-[11px] opacity-65">
                      {notificationsRead ? 'All caught up • 0 unread updates' : 'You have 3 unread updates'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setNotificationsRead(true);
                        onShowToast('All notifications marked as read');
                      }}
                      className="text-[11px] font-bold text-purple-600 hover:underline"
                    >
                      Mark all as read
                    </button>
                    <button type="button" onClick={() => setOpenPopover(null)} className="p-1 rounded-lg opacity-60 hover:opacity-100">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                    <p className="font-extrabold">New Chapter Unlocked!</p>
                    <p className="opacity-75 mt-0.5">Introduction to Technical Documentation is now active.</p>
                    <span className="text-[10px] opacity-60 block mt-1">5 min ago</span>
                  </div>
                  <div className="p-3 rounded-xl inner-tile border">
                    <p className="font-extrabold">Interactive Labs Ready</p>
                    <p className="opacity-75 mt-0.5">Explore Mechanical Harvester Simulation & Lifecycle Routing in Stage 3.</p>
                    <span className="text-[10px] opacity-60 block mt-1">30 min ago</span>
                  </div>
                  <div className="p-3 rounded-xl inner-tile border">
                    <p className="font-extrabold">3-Minute Knowledge Check</p>
                    <p className="opacity-75 mt-0.5">Auto-advance quiz ready in Stage 4.</p>
                    <span className="text-[10px] opacity-60 block mt-1">2 hours ago</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Student Avatar */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onShowToast('Demo Student • X2-iDoc Module 1 Active');
            }}
            title="Student Profile"
            className="w-10 h-10 rounded-full overflow-hidden avatar-ring-glow shrink-0 flex items-center justify-center cursor-pointer"
          >
            <img
              src="/assets/aistudio/Neon_Purple_Student_Avatar_440b1872.png"
              alt="Student Profile"
              className="w-full h-full object-cover scale-[1.14]"
            />
          </button>
        </div>
      </div>
    </header>
  );
};
