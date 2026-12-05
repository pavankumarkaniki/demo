
import React, { useEffect, useRef, useState } from 'react';

import {
  ArrowRight,
  User,
  Bell,
  BookOpen,
  Trophy,
  Flame,
  CheckCircle2,
  X,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Coffee,
  PenTool,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

import { ApplicationTheme, ActiveView } from '../types';
import { UserProfile } from './AuthModal';
import logoSvg from '../x2-idoc.svg';
import './Header.css';

interface HeaderProps {
  theme: ApplicationTheme;
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  onOpenTerminal: () => void;
  currentUser: UserProfile | null;
  onOpenAuthModal: (mode?: 'login' | 'signup') => void;
  onLogout: () => void;
  onToggleStudentProfile: () => void;
}

type PomodoroMode = 'focus' | 'shortBreak' | 'longBreak';

interface CompletionNotice {
  mode: PomodoroMode;
  duration: number;
}

const DEFAULT_DURATIONS: Record<PomodoroMode, number> = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

const MODE_LABELS: Record<PomodoroMode, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

// Plays a short notification sound using Web Audio.
const playCompletionSound = (audioContext: AudioContext | null) => {
  if (!audioContext || soundEngine.isMuted()) return;

  try {
    void audioContext.resume().then(() => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(
        880,
        audioContext.currentTime
      );

      oscillator.frequency.setValueAtTime(
        660,
        audioContext.currentTime + 0.2
      );

      gain.gain.setValueAtTime(0.001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.2,
        audioContext.currentTime + 0.03
      );

      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.6
      );

      oscillator.connect(gain);
      gain.connect(audioContext.destination);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.65);
    });
  } catch (error) {
    console.warn('Unable to play timer completion sound:', error);
  }
};

export default function Header({
  theme,
  activeView,
  onSelectView,
  currentUser,
  onOpenAuthModal,
  onToggleStudentProfile,
}: HeaderProps) {
  const isCad = theme === 'cad-paper';

  const [totalLearningPoints, setTotalLearningPoints] = useState(0);
  const [pointsDelta, setPointsDelta] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(() => soundEngine.isMuted());
  const previousPointsRef = useRef<number | null>(null);

  const handleToggleSound = () => {
    const nextMuted = !isMuted;
    soundEngine.setMuted(nextMuted);
    setIsMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.playClick();
    }
  };

  useEffect(() => {
    const applyPoints = (nextTotal: number) => {
      if (
        previousPointsRef.current !== null &&
        nextTotal > previousPointsRef.current
      ) {
        const diff = nextTotal - previousPointsRef.current;
        setPointsDelta(diff);
        window.setTimeout(() => setPointsDelta(null), 2200);
      }
      previousPointsRef.current = nextTotal;
      setTotalLearningPoints(nextTotal);
    };

    const readPoints = () => {
      try {
        const raw = window.localStorage.getItem('x2idoc-learning-points-v1');
        const ledger = raw ? JSON.parse(raw) : {};
        const total = ledger && typeof ledger === 'object' && !Array.isArray(ledger)
          ? Object.values(ledger).reduce((sum: number, value) =>
              sum + (typeof value === 'number' && Number.isFinite(value) ? value : 0), 0)
          : 0;
        applyPoints(total);
      } catch {
        applyPoints(0);
      }
    };

    const handlePointsUpdate = (event: Event) => {
      const detail = (event as CustomEvent<{ total?: number }>).detail;
      if (typeof detail?.total === 'number' && Number.isFinite(detail.total)) {
        applyPoints(detail.total);
      } else {
        readPoints();
      }
    };

    readPoints();
    window.addEventListener('storage', readPoints);
    window.addEventListener('x2idoc-points-updated', handlePointsUpdate);

    return () => {
      window.removeEventListener('storage', readPoints);
      window.removeEventListener('x2idoc-points-updated', handlePointsUpdate);
    };
  }, []);

  // ==========================================
  // NOTIFICATION STATE
  // ==========================================

  const [showNotifications, setShowNotifications] = useState(false);

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'New Chapter Unlocked!',
      message: 'You have unlocked Advanced Engineering Drawing.',
      time: '5 min ago',
      icon: BookOpen,
      unread: true,
    },
    {
      id: 2,
      title: 'Learning Milestone Achieved',
      message: 'Congratulations! You completed 5 learning modules.',
      time: '30 min ago',
      icon: Trophy,
      unread: true,
    },
    {
      id: 3,
      title: 'Daily Streak Reminder',
      message: 'Keep your learning streak alive. Continue learning today!',
      time: '2 hours ago',
      icon: Flame,
      unread: true,
    },
    {
      id: 4,
      title: 'Module Completed',
      message: 'You successfully completed Introduction to CAD.',
      time: 'Yesterday',
      icon: CheckCircle2,
      unread: false,
    },
  ]);

  const unreadCount = notifications.filter(
    (notification) => notification.unread
  ).length;

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        unread: false,
      }))
    );
  };

  // ==========================================
  // POMODORO TECHNIQUE STATE
  // ==========================================

  const [showPomodoro, setShowPomodoro] = useState(false);

  const [pomodoroMode, setPomodoroMode] =
    useState<PomodoroMode>('focus');

  const [durations, setDurations] =
    useState<Record<PomodoroMode, number>>(DEFAULT_DURATIONS);

  const [timeLeft, setTimeLeft] = useState(
    DEFAULT_DURATIONS.focus * 60
  );

  const [activeSessionDuration, setActiveSessionDuration] =
    useState(DEFAULT_DURATIONS.focus);

  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const [completedSessions, setCompletedSessions] = useState(0);

  const [deadline, setDeadline] = useState<number | null>(null);

  const [completionNotice, setCompletionNotice] =
    useState<CompletionNotice | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);

  const completionHandledRef = useRef(false);

  // ==========================================
  // TIMER HELPERS
  // ==========================================

  const getDurationInSeconds = (mode: PomodoroMode) =>
    durations[mode] * 60;

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`;
  };

  // ==========================================
  // CUSTOM DURATION SETTINGS
  // ==========================================

  const handleDurationChange = (
    mode: PomodoroMode,
    value: number
  ) => {
    if (!Number.isFinite(value)) return;

    const maximum =
      mode === 'focus' ? 180 : mode === 'shortBreak' ? 60 : 120;

    const safeValue = Math.min(
      maximum,
      Math.max(1, Math.floor(value))
    );

    setDurations((previous) => ({
      ...previous,
      [mode]: safeValue,
    }));

    if (pomodoroMode === mode && !isTimerRunning) {
      setTimeLeft(safeValue * 60);
      setActiveSessionDuration(safeValue);
    }
  };

  // ==========================================
  // TIMER COUNTDOWN
  // ==========================================

  useEffect(() => {
    if (!isTimerRunning || deadline === null) return;

    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.ceil((deadline - Date.now()) / 1000)
      );

      setTimeLeft(remaining);

      if (remaining <= 0 && !completionHandledRef.current) {
        completionHandledRef.current = true;

        setIsTimerRunning(false);
        setDeadline(null);

        // Count only completed focus sessions.
        if (pomodoroMode === 'focus') {
          setCompletedSessions((previous) => previous + 1);
        }

        // Play the completion sound.
        playCompletionSound(audioContextRef.current);

        // Save the exact duration selected by the user.
        setCompletionNotice({
          mode: pomodoroMode,
          duration: activeSessionDuration,
        });

        // Automatically reopen the timer if it was closed.
        setShowPomodoro(true);
      }
    };

    updateTimer();

    const interval = window.setInterval(updateTimer, 250);

    return () => window.clearInterval(interval);
  }, [
    isTimerRunning,
    deadline,
    pomodoroMode,
    activeSessionDuration,
  ]);

  // ==========================================
  // START TIMER
  // ==========================================

  const handlePomodoroStart = () => {
    if (timeLeft <= 0) return;

    // Initialize audio after the user's button interaction.
    try {
      if (
        typeof window !== 'undefined' &&
        window.AudioContext
      ) {
        if (!audioContextRef.current) {
          audioContextRef.current = new window.AudioContext();
        }

        void audioContextRef.current.resume();
      }
    } catch (error) {
      console.warn('Audio is not available:', error);
    }

    completionHandledRef.current = false;

    setActiveSessionDuration(durations[pomodoroMode]);
    setDeadline(Date.now() + timeLeft * 1000);
    setIsTimerRunning(true);
    setCompletionNotice(null);
  };

  // ==========================================
  // PAUSE TIMER
  // ==========================================

  const handlePomodoroPause = () => {
    if (deadline !== null) {
      const remaining = Math.max(
        0,
        Math.ceil((deadline - Date.now()) / 1000)
      );

      setTimeLeft(remaining);
    }

    setDeadline(null);
    setIsTimerRunning(false);
  };

  // ==========================================
  // RESET TIMER
  // ==========================================

  const handlePomodoroReset = () => {
    completionHandledRef.current = false;

    setIsTimerRunning(false);
    setDeadline(null);
    setCompletionNotice(null);

    setTimeLeft(getDurationInSeconds(pomodoroMode));
    setActiveSessionDuration(durations[pomodoroMode]);
  };

  // ==========================================
  // CHANGE TIMER MODE
  // ==========================================

  const handlePomodoroMode = (mode: PomodoroMode) => {
    completionHandledRef.current = false;

    setIsTimerRunning(false);
    setDeadline(null);
    setCompletionNotice(null);

    setPomodoroMode(mode);
    setTimeLeft(getDurationInSeconds(mode));
    setActiveSessionDuration(durations[mode]);
  };

  // ==========================================
  // START NEXT SESSION AFTER COMPLETION
  // ==========================================

  const handleStartNextSession = () => {
    if (!completionNotice) return;

    const nextMode: PomodoroMode =
      completionNotice.mode === 'focus'
        ? 'shortBreak'
        : 'focus';

    const nextDuration = durations[nextMode];

    completionHandledRef.current = false;

    setPomodoroMode(nextMode);
    setActiveSessionDuration(nextDuration);
    setTimeLeft(nextDuration * 60);

    setDeadline(Date.now() + nextDuration * 60 * 1000);
    setIsTimerRunning(true);

    setCompletionNotice(null);
    setShowPomodoro(true);
  };

  // ==========================================
  // CLOSE POPUPS ON LOGOUT
  // ==========================================

  useEffect(() => {
    if (!currentUser) {
      setShowNotifications(false);
      setShowPomodoro(false);
      setIsTimerRunning(false);
      setDeadline(null);
      setCompletionNotice(null);
    }
  }, [currentUser]);

  // ==========================================
  // TIMER PROGRESS
  // ==========================================

  const totalDuration = getDurationInSeconds(pomodoroMode);

  const progress =
    totalDuration > 0
      ? ((totalDuration - timeLeft) / totalDuration) * 100
      : 0;

  const circumference = 2 * Math.PI * 76;

  const strokeOffset =
    circumference - (progress / 100) * circumference;

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isCad
          ? 'bg-[#FAF9F6]/90 border-b border-[#CBD5E1] text-[#0F172A] backdrop-blur-md'
          : 'bg-[#090a0f]/90 border-b border-[#222638] text-white backdrop-blur-md'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-22 sm:h-24 flex items-center justify-between">

        {/* BRAND LOGO */}

        <button
          type="button"
          onClick={() => onSelectView('dashboard')}
          className="flex items-center gap-3 cursor-pointer focus:outline-none"
          title="Go to Home / Student Dashboard"
          aria-label="Go to Student Dashboard"
        >
          <img
            src={logoSvg}
            alt="X2-iDoc Logo"
            className="h-16 sm:h-20 w-auto object-contain scale-[1.44] origin-left transition-transform duration-300 hover:scale-[1.5]"
          />
        </button>

        <div className="flex items-center gap-3 font-mono text-xs">

          {/* PLAYGROUND ICON ONLY (AUTHENTICATED STUDENTS ONLY) */}

          {currentUser && (
            <button
              type="button"
              onClick={() => onSelectView('playground')}
              className={`p-2 rounded-lg border transition-all cursor-pointer relative inline-flex items-center justify-center ${
                activeView === 'playground'
                  ? 'border-purple-500 bg-purple-600 text-white shadow-sm'
                  : isCad
                    ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:border-purple-400'
                    : 'border-[#222638] bg-[#11131c] text-slate-300 hover:bg-[#1a1d2b] hover:text-purple-400'
              }`}
              title="Engineering Playground — Illustration & Authoring Labs"
              aria-label="Open Engineering Playground"
            >
              <PenTool size={15} />
            </button>
          )}

          {/* LEARNING POINTS */}

          {currentUser && (
            <div
              className={`relative flex items-center gap-2 rounded-xl border px-3 py-2 font-bold tracking-normal transition-transform duration-300 ${
                pointsDelta ? 'scale-105' : ''
              } ${
                isCad
                  ? 'border-amber-300/80 bg-amber-50 text-amber-800 shadow-xs'
                  : 'border-amber-400/25 bg-amber-400/10 text-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.12)]'
              }`}
              title="Your total learning points"
              aria-label={`${totalLearningPoints.toLocaleString()} learning points`}
            >
              <Trophy size={15} className="shrink-0" />
              <span className="hidden lg:inline text-[10px] uppercase tracking-wider opacity-80">XP</span>
              <strong className="text-xs tabular-nums">{totalLearningPoints.toLocaleString()}</strong>
              {pointsDelta !== null && (
                <span
                  aria-live="polite"
                  className="absolute -bottom-6 right-0 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold shadow-md animate-bounce pointer-events-none"
                >
                  +{pointsDelta}
                </span>
              )}
            </div>
          )}

          {/* ==========================================
              POMODORO TECHNIQUE
          ========================================== */}

          {currentUser && (
            <div className="pomodoro-wrapper">

              <button
                type="button"
                onClick={() => {
                  setShowPomodoro((previous) => !previous);
                  setShowNotifications(false);
                }}
                className={`pomodoro-trigger ${
                  isCad ? 'pomodoro-trigger-cad' : 'pomodoro-trigger-dark'
                } ${showPomodoro ? 'pomodoro-trigger-active' : ''}`}
                title="Pomodoro Technique"
                aria-label="Open Pomodoro Technique"
                aria-expanded={showPomodoro}
                aria-haspopup="dialog"
              >
                <Timer size={19} />

                {isTimerRunning && (
                  <span className="pomodoro-running-dot" />
                )}
              </button>

              {showPomodoro && (
                <div
                  className={`pomodoro-popup ${
                    isCad
                      ? 'pomodoro-popup-cad'
                      : 'pomodoro-popup-dark'
                  }`}
                  role="dialog"
                  aria-label="Pomodoro Technique"
                >

                  {/* HEADER */}

                  <div className="pomodoro-header">
                    <div className="pomodoro-heading">
                      <div className="pomodoro-heading-icon">
                        <Timer size={18} />
                      </div>

                      <div>
                        <h3>Pomodoro Technique</h3>
                        <p>Stay focused. Achieve more.</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="pomodoro-close"
                      onClick={() => setShowPomodoro(false)}
                      aria-label="Close Pomodoro Timer"
                    >
                      <X size={17} />
                    </button>
                  </div>

                  {/* TIMER MODES */}

                  <div className="pomodoro-modes">
                    <button
                      type="button"
                      className={
                        pomodoroMode === 'focus'
                          ? 'pomodoro-mode-active'
                          : ''
                      }
                      onClick={() => handlePomodoroMode('focus')}
                    >
                      <Timer size={13} />
                      Focus
                    </button>

                    <button
                      type="button"
                      className={
                        pomodoroMode === 'shortBreak'
                          ? 'pomodoro-mode-active'
                          : ''
                      }
                      onClick={() => handlePomodoroMode('shortBreak')}
                    >
                      <Coffee size={13} />
                      Short Break
                    </button>

                    <button
                      type="button"
                      className={
                        pomodoroMode === 'longBreak'
                          ? 'pomodoro-mode-active'
                          : ''
                      }
                      onClick={() => handlePomodoroMode('longBreak')}
                    >
                      <Coffee size={13} />
                      Long Break
                    </button>
                  </div>

                  {/* CUSTOM DURATION SETTINGS */}

                  <div className="pomodoro-custom-settings">

                    <label>
                      Focus
                      <input
                        type="number"
                        min="1"
                        max="180"
                        value={durations.focus}
                        disabled={
                          isTimerRunning && pomodoroMode === 'focus'
                        }
                        onChange={(event) =>
                          handleDurationChange(
                            'focus',
                            Number(event.target.value)
                          )
                        }
                      />
                      <span>min</span>
                    </label>

                    <label>
                      Short Break
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={durations.shortBreak}
                        disabled={
                          isTimerRunning &&
                          pomodoroMode === 'shortBreak'
                        }
                        onChange={(event) =>
                          handleDurationChange(
                            'shortBreak',
                            Number(event.target.value)
                          )
                        }
                      />
                      <span>min</span>
                    </label>

                    <label>
                      Long Break
                      <input
                        type="number"
                        min="1"
                        max="120"
                        value={durations.longBreak}
                        disabled={
                          isTimerRunning &&
                          pomodoroMode === 'longBreak'
                        }
                        onChange={(event) =>
                          handleDurationChange(
                            'longBreak',
                            Number(event.target.value)
                          )
                        }
                      />
                      <span>min</span>
                    </label>

                  </div>

                  {/* CIRCULAR TIMER */}

                  <div className="pomodoro-timer-container">
                    <svg
                      className="pomodoro-timer-ring"
                      viewBox="0 0 180 180"
                      aria-hidden="true"
                    >
                      <circle
                        className="pomodoro-ring-background"
                        cx="90"
                        cy="90"
                        r="76"
                        fill="none"
                        strokeWidth="8"
                      />

                      <circle
                        className="pomodoro-ring-progress"
                        cx="90"
                        cy="90"
                        r="76"
                        fill="none"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeOffset}
                        transform="rotate(-90 90 90)"
                      />
                    </svg>

                    <div className="pomodoro-timer-content">
                      <span className="pomodoro-timer-label">
                        {MODE_LABELS[pomodoroMode]}
                      </span>

                      <span className="pomodoro-time" aria-live="off">
                        {formatTime(timeLeft)}
                      </span>

                      <span className="pomodoro-timer-status">
                        {isTimerRunning
                          ? 'TIME TO FOCUS'
                          : timeLeft === 0
                            ? 'SESSION COMPLETED'
                            : 'READY WHEN YOU ARE'}
                      </span>
                    </div>
                  </div>

                  {/* TIMER CONTROLS */}

                  <div className="pomodoro-controls">
                    <button
                      type="button"
                      className="pomodoro-start-button"
                      onClick={
                        isTimerRunning
                          ? handlePomodoroPause
                          : handlePomodoroStart
                      }
                      disabled={!isTimerRunning && timeLeft === 0}
                    >
                      {isTimerRunning ? (
                        <>
                          <Pause size={16} />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play size={16} />
                          {timeLeft === totalDuration
                            ? 'Start Focus'
                            : timeLeft === 0
                              ? 'Completed'
                              : 'Resume'}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="pomodoro-reset-button"
                      onClick={handlePomodoroReset}
                      title="Reset Timer"
                      aria-label="Reset Timer"
                    >
                      <RotateCcw size={17} />
                    </button>
                  </div>

                  {/* SESSION TRACKER */}

                  <div className="pomodoro-session-tracker">
                    <div className="pomodoro-session-info">
                      <div>
                        <Trophy size={16} />
                        <span>Completed Focus Sessions</span>
                      </div>

                      <strong>{completedSessions}</strong>
                    </div>

                    <div className="pomodoro-session-dots">
                      {Array.from({ length: 4 }).map((_, index) => (
                        <span
                          key={index}
                          className={
                            index < completedSessions % 4
                              ? 'pomodoro-session-dot completed'
                              : 'pomodoro-session-dot'
                          }
                        />
                      ))}
                    </div>

                    <p>
                      Complete 4 focus sessions to reach your next milestone.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              GLOBAL SOUND MUTE TOGGLE
          ========================================== */}

          <button
            type="button"
            onClick={handleToggleSound}
            className={`notification-trigger ${
              isCad ? 'notification-cad' : 'notification-dark'
            } ${isMuted ? 'notification-active' : ''}`}
            title={isMuted ? 'Unmute all sounds' : 'Mute all sounds'}
            aria-label={isMuted ? 'Unmute all sounds' : 'Mute all sounds'}
            aria-pressed={isMuted}
          >
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>

          {/* ==========================================
              NOTIFICATIONS
          ========================================== */}

          {currentUser && (
            <div className="notification-wrapper">

              <button
                type="button"
                onClick={() => {
                  setShowNotifications((previous) => !previous);
                  setShowPomodoro(false);
                }}
                className={`notification-trigger ${
                  isCad ? 'notification-cad' : 'notification-dark'
                } ${showNotifications ? 'notification-active' : ''}`}
                title="Notifications"
                aria-label={`Notifications, ${unreadCount} unread`}
                aria-expanded={showNotifications}
                aria-haspopup="true"
              >
                <Bell size={18} />

                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div
                  className={`notification-popup ${
                    isCad
                      ? 'notification-popup-cad'
                      : 'notification-popup-dark'
                  }`}
                  role="dialog"
                  aria-label="Notifications"
                >
                  <div className="notification-header">
                    <div>
                      <h3>Notifications</h3>
                      <p>
                        {unreadCount > 0
                          ? `You have ${unreadCount} unread updates`
                          : 'You are all caught up!'}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="notification-close"
                      onClick={() => setShowNotifications(false)}
                      aria-label="Close notifications"
                    >
                      <X size={17} />
                    </button>
                  </div>

                  {unreadCount > 0 && (
                    <div className="notification-actions">
                      <button type="button" onClick={markAllAsRead}>
                        <CheckCircle2 size={13} />
                        <span>Mark all as read</span>
                      </button>
                    </div>
                  )}

                  <div className="notification-list">
                    {notifications.length > 0 ? (
                      notifications.map((notification) => {
                        const NotificationIcon = notification.icon;

                        return (
                          <button
                            type="button"
                            key={notification.id}
                            className={`notification-item ${
                              notification.unread
                                ? 'notification-unread'
                                : ''
                            }`}
                            onClick={() => {
                              setNotifications((previous) =>
                                previous.map((item) =>
                                  item.id === notification.id
                                    ? { ...item, unread: false }
                                    : item
                                )
                              );
                            }}
                          >
                            <div className="notification-icon">
                              <NotificationIcon size={19} />
                            </div>

                            <div className="notification-content">
                              <div className="notification-title-row">
                                <h4>{notification.title}</h4>

                                {notification.unread && (
                                  <span className="notification-unread-dot" />
                                )}
                              </div>

                              <p>{notification.message}</p>

                              <span className="notification-time">
                                {notification.time}
                              </span>
                            </div>
                          </button>
                        );
                      })
                    ) : (
                      <div className="notification-empty">
                        <Bell size={30} />
                        <h4>No notifications</h4>
                        <p>You're all caught up!</p>
                      </div>
                    )}
                  </div>

                  <div className="notification-footer">
                    <span>Showing {notifications.length} updates</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              STUDENT PROFILE / LOGIN
          ========================================== */}

          {currentUser ? (
            <button
              type="button"
              onClick={() => {
                onToggleStudentProfile();
              }}
              className="w-11 h-11 rounded-full overflow-hidden border-2 border-purple-500 shadow-[0_0_12px_rgba(168,85,247,0.5)] hover:scale-110 transition-transform cursor-pointer"
              title="Student Profile"
              aria-label="Open Student Profile"
            >
              <img
                src="https://res.cloudinary.com/jjazknqs/image/upload/f_auto,q_auto/Neon_Purple_Student_Avatar"
                alt="Student Avatar"
                className="w-full h-full object-cover"
              />
            </button>
          ) : (
            <div className="flex items-center gap-2">

              <button
                type="button"
                onClick={() => onOpenAuthModal('login')}
                className={`px-3.5 py-2 rounded-lg border font-mono text-xs font-bold transition-all cursor-pointer ${
                  isCad
                    ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    : 'border-[#222638] bg-[#11131c] text-slate-300 hover:text-white hover:border-slate-600'
                }`}
              >
                SIGN IN
              </button>

              <button
                type="button"
                onClick={() => onOpenAuthModal('signup')}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <User size={14} />
                <span>GET STARTED</span>
                <ArrowRight size={12} />
              </button>

            </div>
          )}
        </div>
      </div>

      {/* ==========================================
          POMODORO COMPLETION POPUP
      ========================================== */}

      {currentUser && completionNotice && (
        <div
          className={`fixed top-28 right-6 z-[70] w-[min(360px,calc(100vw-32px))] rounded-2xl border p-5 shadow-2xl ${
            isCad
              ? 'bg-white border-slate-200 text-slate-900'
              : 'bg-[#151827] border-[#34394e] text-white'
          }`}
          role="alertdialog"
          aria-label="Pomodoro session completed"
          aria-live="assertive"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
                <Trophy size={23} />
              </div>

              <div>
                <h3 className="font-bold text-base">
                  {completionNotice.mode === 'focus'
                    ? 'Focus Session Completed!'
                    : 'Break Completed!'}
                </h3>

                <p className="text-xs opacity-65 mt-1">
                  Pomodoro Technique
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCompletionNotice(null)}
              className="p-1 rounded-lg opacity-60 hover:opacity-100"
              aria-label="Close completion popup"
            >
              <X size={18} />
            </button>
          </div>

          <div className="my-5 text-center">
            <p className="text-3xl font-bold text-emerald-500">
              {completionNotice.duration} min
            </p>

            <p className="text-sm opacity-75 mt-2">
              {completionNotice.mode === 'focus'
                ? `Great work! You completed your ${completionNotice.duration}-minute focus session.`
                : `Well done! You completed your ${completionNotice.duration}-minute break.`}
            </p>
          </div>

          <button
            type="button"
            onClick={handleStartNextSession}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 transition-colors"
          >
            <Play size={16} />

            {completionNotice.mode === 'focus'
              ? `Start ${durations.shortBreak}-min Short Break`
              : `Start ${durations.focus}-min Focus`}
          </button>

          <p className="text-[11px] text-center opacity-50 mt-3">
            Your next session is ready when you are.
          </p>
        </div>
      )}
    </header>
  );
}
