import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BrainCircuit,
  CheckCircle2,
  Clock,
  Compass,
  Gauge,
  Layers,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { QUIZ_QUESTIONS } from '../data/moduleData';
import { soundEngine } from '../utils/soundEngine';

interface Stage4QuizProps {
  onCompleteQuiz: (earnedPts: number, toastMsg: string) => void;
  onBackToContent: () => void;
}

const TOTAL_SECONDS = 180;
const POINTS_PER_QUESTION = 25;

// Concise topic labels strictly mapped to the 12 Module 1 questions
const QUESTION_TOPICS = [
  'Core Definition',
  'Lifecycle Tasks',
  'Tractor Case Study',
  'Documentation Benefits',
  '10 Engineering Sectors',
  'Spare Parts & IPC',
  'Manufacturing SOP',
  'Electrical Diagrams',
  'Illustration Stack',
  'Digital & AR Workflows',
  'Compliance & Safety Docs',
  'CAD & IsoDraw Tools',
];

export const Stage4Quiz: React.FC<Stage4QuizProps> = ({ onCompleteQuiz, onBackToContent }) => {
  const [phase, setPhase] = useState<'start' | 'active' | 'results'>('start');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [isTimeout, setIsTimeout] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [previewNodeIdx, setPreviewNodeIdx] = useState(0);
  const [confirmingOption, setConfirmingOption] = useState<number | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'correct' | 'missed'>('all');
  const [navDirection, setNavDirection] = useState<1 | -1>(1);

  const questionPanelVariants = {
    enter: (dir: 1 | -1) => ({
      opacity: 0,
      x: dir > 0 ? 18 : -18,
      scale: 0.992,
    }),
    center: {
      opacity: 1,
      x: 0,
      scale: 1,
    },
    exit: (dir: 1 | -1) => ({
      opacity: 0,
      x: dir > 0 ? -18 : 18,
      scale: 0.992,
    }),
  };

  const startedAtRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const submittedRef = useRef(false);
  const isAdvancingRef = useRef(false);
  const answersRef = useRef<Record<number, number>>(answers);
  const currentIdxRef = useRef<number>(currentIdx);
  const secondsLeftRef = useRef<number>(secondsLeft);
  const warned30Ref = useRef(false);
  const warned10Ref = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    currentIdxRef.current = currentIdx;
  }, [currentIdx]);

  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const formatClock = (sec: number) => {
    const safe = Math.max(0, sec);
    const m = String(Math.floor(safe / 60)).padStart(2, '0');
    const s = String(safe % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const toggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.playBeepBeep();
    }
  };

  const finalizeQuiz = useCallback(
    (timedOut: boolean, finalAnswers: Record<number, number>) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      isAdvancingRef.current = false;
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);

      let correctCount = 0;
      QUIZ_QUESTIONS.forEach((q, idx) => {
        if (finalAnswers[idx] === q.correct) correctCount += 1;
      });
      const earnedPts = correctCount * POINTS_PER_QUESTION;

      const elapsed = timedOut
        ? TOTAL_SECONDS
        : startedAtRef.current
          ? Math.min(TOTAL_SECONDS, Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000)))
          : TOTAL_SECONDS - secondsLeftRef.current;

      setElapsedSeconds(elapsed);
      setIsTimeout(timedOut);
      setConfirmingOption(null);
      setReviewFilter('all');
      setPhase('results');

      if (correctCount >= 6) {
        soundEngine.playSuccessChime();
      } else if (timedOut) {
        soundEngine.playErrorBeepBeep();
      } else {
        soundEngine.playBeepBeep();
      }

      onCompleteQuiz(
        earnedPts,
        earnedPts > 0 ? `Quiz complete! +${earnedPts} PTS earned` : 'Quiz complete! Review your answers below'
      );
    },
    [onCompleteQuiz]
  );

  // Stable single-interval countdown while assessment is active
  useEffect(() => {
    if (phase !== 'active') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        const next = prev - 1;
        if (next === 30 && !warned30Ref.current) {
          warned30Ref.current = true;
          soundEngine.playBeepBeep();
        }
        if (next === 10 && !warned10Ref.current) {
          warned10Ref.current = true;
          soundEngine.playBeepBeep();
        }
        if (prev > 1) return next;
        window.clearInterval(id);
        finalizeQuiz(true, answersRef.current);
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, finalizeQuiz]);

  const startTest = () => {
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    submittedRef.current = false;
    isAdvancingRef.current = false;
    warned30Ref.current = false;
    warned10Ref.current = false;
    startedAtRef.current = Date.now();
    setAnswers({});
    answersRef.current = {};
    setCurrentIdx(0);
    currentIdxRef.current = 0;
    setNavDirection(1);
    setConfirmingOption(null);
    setSecondsLeft(TOTAL_SECONDS);
    secondsLeftRef.current = TOTAL_SECONDS;
    setIsTimeout(false);
    setPhase('active');
    soundEngine.playBeepBeep();
  };

  const selectOptionAndAdvance = useCallback(
    (optIdx: number) => {
      if (phase !== 'active' || isAdvancingRef.current || submittedRef.current) return;
      const activeIdx = Math.min(Math.max(0, currentIdxRef.current), QUIZ_QUESTIONS.length - 1);
      isAdvancingRef.current = true;
      setConfirmingOption(optIdx);
      soundEngine.playQuizSelect();

      const nextAnswers = { ...answersRef.current, [activeIdx]: optIdx };
      answersRef.current = nextAnswers;
      setAnswers(nextAnswers);

      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = window.setTimeout(() => {
        isAdvancingRef.current = false;
        setConfirmingOption(null);
        if (activeIdx < QUIZ_QUESTIONS.length - 1) {
          const nextIdx = Math.min(QUIZ_QUESTIONS.length - 1, activeIdx + 1);
          currentIdxRef.current = nextIdx;
          setNavDirection(1);
          setCurrentIdx(nextIdx);
        } else {
          finalizeQuiz(false, nextAnswers);
        }
      }, 280);
    },
    [phase, finalizeQuiz]
  );

  const handlePrevious = () => {
    if (currentIdxRef.current <= 0) return;
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    isAdvancingRef.current = false;
    setConfirmingOption(null);
    soundEngine.playClick();
    const prevIdx = Math.max(0, currentIdxRef.current - 1);
    setNavDirection(-1);
    currentIdxRef.current = prevIdx;
    setCurrentIdx(prevIdx);
  };

  // Keyboard support (A-D or 1-4) during active assessment
  useEffect(() => {
    if (phase !== 'active') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toUpperCase();
      const map: Record<string, number> = { A: 0, '1': 0, B: 1, '2': 1, C: 2, '3': 2, D: 3, '4': 3 };
      if (key in map) {
        e.preventDefault();
        selectOptionAndAdvance(map[key]);
      } else if (e.key === 'ArrowLeft' && currentIdxRef.current > 0) {
        e.preventDefault();
        if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
        isAdvancingRef.current = false;
        setConfirmingOption(null);
        soundEngine.playClick();
        const prevIdx = Math.max(0, currentIdxRef.current - 1);
        setNavDirection(-1);
        currentIdxRef.current = prevIdx;
        setCurrentIdx(prevIdx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, selectOptionAndAdvance]);

  const answeredCount = Object.keys(answers).length;
  const safeIdx = Math.min(Math.max(0, currentIdx), QUIZ_QUESTIONS.length - 1);
  const currentQ = QUIZ_QUESTIONS[safeIdx] ?? QUIZ_QUESTIONS[0];
  const letters = ['A', 'B', 'C', 'D'];
  const maxPoints = QUIZ_QUESTIONS.length * POINTS_PER_QUESTION;

  // Results calculations
  let correctTotal = 0;
  let unansweredTotal = 0;
  QUIZ_QUESTIONS.forEach((q, idx) => {
    if (answers[idx] === undefined) {
      unansweredTotal += 1;
    } else if (answers[idx] === q.correct) {
      correctTotal += 1;
    }
  });
  const incorrectTotal = QUIZ_QUESTIONS.length - correctTotal - unansweredTotal;
  const accuracyPct = Math.round((correctTotal / QUIZ_QUESTIONS.length) * 100);
  const earnedTotal = correctTotal * POINTS_PER_QUESTION;
  const remainingTotal = Math.max(0, TOTAL_SECONDS - elapsedSeconds);

  // SVG Ring math
  const timerCircumference = 2 * Math.PI * 18;
  const timerDashOffset = timerCircumference * (1 - secondsLeft / TOTAL_SECONDS);
  const launchCircumference = 2 * Math.PI * 52;
  const resultsCircumference = 2 * Math.PI * 46;
  const resultsDashOffset = resultsCircumference * (1 - accuracyPct / 100);
  const isLowTime = secondsLeft <= 30;

  const filteredQuestions = QUIZ_QUESTIONS.map((q, idx) => ({ q, idx })).filter(({ q, idx }) => {
    const isRight = answers[idx] === q.correct;
    if (reviewFilter === 'correct') return isRight;
    if (reviewFilter === 'missed') return !isRight;
    return true;
  });

  const performanceStatus =
    accuracyPct >= 80
      ? { label: 'Mastery Achieved', icon: Trophy }
      : accuracyPct >= 60
        ? { label: 'Assessment Passed', icon: ShieldCheck }
        : { label: 'Review Recommended', icon: Compass };
  const PerfIcon = performanceStatus.icon;

  return (
    <MotionConfig reducedMotion="user">
      <div className="stage-transition space-y-6">
        <AnimatePresence mode="wait">
          {/* ==================== PHASE 1: IMMERSIVE LAUNCH SCREEN ==================== */}
          {phase === 'start' && (
            <motion.div
              key="phase-start"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="hero-glow-light rounded-3xl p-6 sm:p-8 lg:p-10 relative overflow-hidden"
            >
          {/* Top Diagnostic Bar */}
          <div className="flex items-center justify-between gap-3 pb-5 mb-6 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-600/12 text-purple-600 flex items-center justify-center border border-purple-500/25">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-600">
                STAGE 04 • KNOWLEDGE CHECK
              </span>
            </div>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={muted ? 'Unmute assessment audio' : 'Mute assessment audio'}
              className="px-3 py-1.5 rounded-xl border inner-tile text-xs font-bold flex items-center gap-1.5 hover:border-purple-500 transition cursor-pointer"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 opacity-70" /> : <Volume2 className="w-3.5 h-3.5 text-purple-600" />}
              <span>{muted ? 'Sound Off' : 'Sound On'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            {/* Left Launch Brief & Controls */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                  Ready to Test Your Knowledge?
                </h2>
                <p className="text-xs sm:text-sm opacity-75 mt-2.5 leading-relaxed max-w-xl">
                  Evaluate your understanding of technical documentation fundamentals, the tractor case study, engineering industries, document types, and career paths.
                </p>
              </div>

              {/* 3 Key Telemetry Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="inner-tile p-3.5 rounded-2xl border flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-600/12 text-purple-600 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold tabular-nums">03:00 Timer</p>
                    <p className="text-[11px] opacity-65">3-minute countdown</p>
                  </div>
                </div>

                <div className="inner-tile p-3.5 rounded-2xl border flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-600/12 text-purple-600 flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold">Auto-Advance</p>
                    <p className="text-[11px] opacity-65">Instant next on click</p>
                  </div>
                </div>

                <div className="inner-tile p-3.5 rounded-2xl border flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-600/12 text-purple-600 flex items-center justify-center shrink-0">
                    <Trophy className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold tabular-nums">+{maxPoints} Max PTS</p>
                    <p className="text-[11px] opacity-65 tabular-nums">{QUIZ_QUESTIONS.length} questions</p>
                  </div>
                </div>
              </div>

              {/* Action CTA */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={startTest}
                  className="btn-brand-primary px-8 py-4 rounded-2xl text-sm sm:text-base font-extrabold inline-flex items-center gap-2.5 shadow-xl cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Test Knowledge</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-[11px] font-semibold opacity-65">
                  +25 PTS per accurate answer • Keyboard A–D supported
                </span>
              </div>
            </div>

            {/* Right Interactive Engineering Assessment Schematic */}
            <div className="lg:col-span-5">
              <div className="inner-tile rounded-2xl border p-5 relative overflow-hidden">
                {/* CAD Corner Brackets */}
                <span className="absolute top-2.5 left-2.5 w-3 h-3 border-t-2 border-l-2 border-purple-500/45 rounded-tl-sm pointer-events-none" />
                <span className="absolute top-2.5 right-2.5 w-3 h-3 border-t-2 border-r-2 border-purple-500/45 rounded-tr-sm pointer-events-none" />
                <span className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b-2 border-l-2 border-purple-500/45 rounded-bl-sm pointer-events-none" />
                <span className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b-2 border-r-2 border-purple-500/45 rounded-br-sm pointer-events-none" />

                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider opacity-65 mb-4">
                  <span>ASSESSMENT CALIBRATION</span>
                  <span className="text-purple-600 font-mono tabular-nums">MOD-01 • {QUIZ_QUESTIONS.length} ITEMS</span>
                </div>

                {/* Animated Radial Timer Preview */}
                <div className="flex items-center gap-5 pb-4 mb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                    <svg className="w-28 h-28 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                      <circle
                        cx="60"
                        cy="60"
                        r="52"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="6"
                        className="text-purple-500/15"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="52"
                        fill="none"
                        stroke="url(#quizLaunchGrad)"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={launchCircumference}
                        strokeDashoffset={launchCircumference * 0.15}
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="42"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeDasharray="4 6"
                        className="text-purple-500/40 quiz-orbit-slow"
                      />
                      <defs>
                        <linearGradient id="quizLaunchGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#8B5CF6" />
                          <stop offset="100%" stopColor="#6D28D9" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl font-extrabold font-mono tabular-nums">03:00</span>
                      <span className="text-[9px] font-extrabold uppercase tracking-widest opacity-60">TIME LIMIT</span>
                    </div>
                  </div>

                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="opacity-70">Question Bank</span>
                      <span className="text-purple-600 tabular-nums font-extrabold">{QUIZ_QUESTIONS.length} Questions</span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="opacity-70">Scoring</span>
                      <span className="text-purple-600 tabular-nums font-extrabold">+{POINTS_PER_QUESTION} PTS Each</span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="opacity-70">Navigation</span>
                      <span className="font-extrabold">Auto + Previous</span>
                    </div>
                  </div>
                </div>

                {/* Unnumbered Interactive Topic Coverage */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-65">
                      Module 1 Topic Coverage (Click to inspect)
                    </span>
                    <span className="text-[10px] font-extrabold text-purple-600">
                      {QUESTION_TOPICS[previewNodeIdx]}
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5 mb-3">
                    {QUIZ_QUESTIONS.map((_, idx) => {
                      const active = previewNodeIdx === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          aria-label={`Inspect ${QUESTION_TOPICS[idx] || 'Module 1 Topic'}`}
                          onClick={() => {
                            soundEngine.playClick();
                            setPreviewNodeIdx(idx);
                          }}
                          className={`h-2.5 rounded-full transition-all cursor-pointer ${
                            active
                              ? 'bg-purple-600 shadow-sm scale-y-110'
                              : 'bg-purple-500/20 hover:bg-purple-500/45'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <div className="surface-card-light rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600">
                        Assessment Focus
                      </p>
                      <p className="text-xs font-bold truncate">{QUESTION_TOPICS[previewNodeIdx]}</p>
                    </div>
                    <span className="text-[10px] font-extrabold font-mono text-purple-600 shrink-0 tabular-nums">
                      +{POINTS_PER_QUESTION} PTS
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </motion.div>
          )}

          {/* ==================== PHASE 2: ACTIVE INTERACTIVE QUESTIONNAIRE ==================== */}
          {phase === 'active' && (
            <motion.div
              key="phase-active"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
          {/* Compact Dynamic Assessment Header */}
          <div className="surface-card-light rounded-2xl p-4 sm:p-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-500/20">
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-600 block">
                    Timed Assessment • Auto-Advance Active
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold mt-0.5">
                    {QUESTION_TOPICS[safeIdx] || 'Module 1 Knowledge Check'}
                  </h2>
                </div>
              </div>

              {/* Right Corner Telemetry: Answered Count + Countdown Ring + Sound Toggle */}
              <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
                <div className="px-3.5 py-2 rounded-xl border inner-tile flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="text-xs font-extrabold tabular-nums">
                    {answeredCount}/{QUIZ_QUESTIONS.length} <span className="opacity-70 font-bold">Answered</span>
                  </span>
                </div>

                <div
                  className={`px-3.5 py-2 rounded-xl border flex items-center gap-3 transition-colors ${
                    isLowTime
                      ? 'border-purple-600 bg-purple-600 text-white shadow-md shadow-purple-500/25'
                      : 'inner-tile border-purple-500/30'
                  }`}
                >
                  <div className="relative w-9 h-9 shrink-0 flex items-center justify-center">
                    <svg className="w-9 h-9 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
                      <circle
                        cx="22"
                        cy="22"
                        r="18"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        className={isLowTime ? 'text-white/25' : 'text-purple-500/20'}
                      />
                      <circle
                        cx="22"
                        cy="22"
                        r="18"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray={timerCircumference}
                        strokeDashoffset={timerDashOffset}
                        className={isLowTime ? 'text-white transition-all duration-500' : 'text-purple-600 transition-all duration-500'}
                      />
                    </svg>
                    {isLowTime ? (
                      <AlertTriangle className="w-3.5 h-3.5 absolute" />
                    ) : (
                      <Timer className="w-3.5 h-3.5 absolute text-purple-600" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] font-extrabold uppercase tracking-wider ${isLowTime ? 'text-white/90' : 'opacity-65'}`}>
                        {isLowTime ? 'LOW TIME' : 'TIME LEFT'}
                      </span>
                    </div>
                    <span className="text-base font-extrabold font-mono tabular-nums leading-none">
                      {formatClock(secondsLeft)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={muted ? 'Unmute assessment audio' : 'Mute assessment audio'}
                  className="p-2.5 rounded-xl border inner-tile hover:border-purple-500 transition cursor-pointer"
                  title={muted ? 'Sound Off' : 'Sound On'}
                >
                  {muted ? <VolumeX className="w-4 h-4 opacity-70" /> : <Volume2 className="w-4 h-4 text-purple-600" />}
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Question Deck with Directional Entrance/Exit Transitions */}
          {currentQ && (
          <div className="relative overflow-hidden">
            <AnimatePresence mode="wait" initial={false} custom={navDirection}>
              <motion.div
                key={safeIdx}
                custom={navDirection}
                variants={questionPanelVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="surface-card-light rounded-3xl p-6 sm:p-8 relative overflow-hidden"
              >
            {/* Blueprint Corner Accents */}
            <span className="absolute top-3 left-3 w-3.5 h-3.5 border-t-2 border-l-2 border-purple-500/35 rounded-tl-sm pointer-events-none" />
            <span className="absolute top-3 right-3 w-3.5 h-3.5 border-t-2 border-r-2 border-purple-500/35 rounded-tr-sm pointer-events-none" />

            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider bg-purple-500/12 text-purple-600 border border-purple-500/20">
                {QUESTION_TOPICS[safeIdx]}
              </span>
              <span className="text-[11px] font-extrabold font-mono text-purple-600 tabular-nums">
                +25 PTS VALUE
              </span>
            </div>

            <h3 className="text-lg sm:text-xl font-extrabold leading-snug mb-6">{currentQ.q}</h3>

            {/* 2x2 Tactile Engineering Choice Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {currentQ.options.map((optText, optIdx) => {
                const isSelected = answers[safeIdx] === optIdx;
                const isJustConfirmed = confirmingOption === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => selectOptionAndAdvance(optIdx)}
                    className={`group text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-start justify-between gap-3.5 cursor-pointer ${
                      isSelected || isJustConfirmed
                        ? 'border-purple-600 bg-purple-600 text-white shadow-lg shadow-purple-500/25 -translate-y-0.5'
                        : 'inner-tile hover:border-purple-500 hover:-translate-y-0.5 hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl text-xs font-mono font-extrabold flex items-center justify-center shrink-0 transition-colors ${
                          isSelected || isJustConfirmed
                            ? 'bg-white text-purple-600'
                            : 'bg-purple-500/12 text-purple-600 group-hover:bg-purple-600 group-hover:text-white'
                        }`}
                      >
                        {letters[optIdx]}
                      </span>
                      <span className="text-xs sm:text-sm font-bold leading-relaxed pt-0.5">{optText}</span>
                    </div>

                    <span className="shrink-0 pt-1">
                      {isSelected || isJustConfirmed ? (
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-purple-500/35 block group-hover:border-purple-500" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Footer Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-5 mt-6 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <button
                type="button"
                disabled={safeIdx === 0}
                onClick={handlePrevious}
                className="px-4 py-2 rounded-xl border text-xs font-bold hover:border-purple-500 transition flex items-center gap-1.5 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Previous
              </button>

              <div className="flex items-center gap-3">
                <span className="text-[11px] font-semibold opacity-65 hidden sm:inline">
                  Select an option or press A–D to advance automatically
                </span>
                {answeredCount === QUIZ_QUESTIONS.length && (
                  <button
                    type="button"
                    onClick={() => finalizeQuiz(false, answersRef.current)}
                    className="btn-brand-primary px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Finish &amp; Submit</span>
                  </button>
                )}
              </div>
            </div>
              </motion.div>
            </AnimatePresence>
          </div>
          )}
        </motion.div>
          )}

          {/* ==================== PHASE 3: ASSESSMENT SUMMARY & REVIEW ==================== */}
          {phase === 'results' && (
            <motion.div
              key="phase-results"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
          <div className="hero-glow-light rounded-3xl p-6 sm:p-8 lg:p-10 border border-purple-500/25">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-purple-500/25">
                  <Award className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-purple-500/12 text-purple-600">
                      ASSESSMENT COMPLETE
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider inner-tile border flex items-center gap-1">
                      <PerfIcon className="w-3 h-3 text-purple-600" />
                      {performanceStatus.label}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold mt-1.5 tracking-tight">Assessment Summary</h2>
                  <p className="text-xs font-semibold opacity-70 mt-0.5 tabular-nums">
                    {isTimeout
                      ? 'Time limit reached (03:00)'
                      : `Completed in ${formatClock(elapsedSeconds)} • ${formatClock(remainingTotal)} remaining`}
                  </p>
                </div>
              </div>

              {/* Animated Circular Score Ring + Earned Points */}
              <div className="flex items-center gap-4 self-start lg:self-center">
                <div className="inner-tile px-4 py-3 rounded-2xl border flex items-center gap-3.5">
                  <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
                    <svg className="w-20 h-20 -rotate-90" viewBox="0 0 108 108" aria-hidden="true">
                      <circle
                        cx="54"
                        cy="54"
                        r="46"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        className="text-purple-500/15"
                      />
                      <circle
                        cx="54"
                        cy="54"
                        r="46"
                        fill="none"
                        stroke="url(#quizResultGrad)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={resultsCircumference}
                        strokeDashoffset={resultsDashOffset}
                        className="transition-all duration-700"
                      />
                      <defs>
                        <linearGradient id="quizResultGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#8B5CF6" />
                          <stop offset="100%" stopColor="#6D28D9" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-lg font-extrabold text-purple-600 tabular-nums leading-none">
                        {accuracyPct}%
                      </span>
                      <span className="text-[9px] font-bold uppercase opacity-60 mt-0.5">Score</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-60 block">
                      Points Earned
                    </span>
                    <span className="text-2xl sm:text-3xl font-extrabold text-purple-600 tabular-nums">
                      +{earnedTotal}
                    </span>
                    <span className="text-[11px] font-semibold opacity-65 block tabular-nums">of {maxPoints} Max PTS</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Structured KPI Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="inner-tile p-3.5 rounded-2xl border">
                <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-60 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-purple-600" /> Correct
                </span>
                <p className="text-lg font-extrabold mt-1 tabular-nums">
                  {correctTotal} <span className="text-xs font-semibold opacity-60">/ {QUIZ_QUESTIONS.length}</span>
                </p>
              </div>
              <div className="inner-tile p-3.5 rounded-2xl border">
                <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-60 flex items-center gap-1">
                  <XCircle className="w-3 h-3 opacity-70" /> Incorrect
                </span>
                <p className="text-lg font-extrabold mt-1 tabular-nums">{incorrectTotal}</p>
              </div>
              <div className="inner-tile p-3.5 rounded-2xl border">
                <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-60 flex items-center gap-1">
                  <Gauge className="w-3 h-3 opacity-70" /> Unanswered
                </span>
                <p className="text-lg font-extrabold mt-1 tabular-nums">{unansweredTotal}</p>
              </div>
              <div className="inner-tile p-3.5 rounded-2xl border">
                <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-60 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-purple-600" /> Time Taken
                </span>
                <p className="text-lg font-extrabold font-mono mt-1 tabular-nums">{formatClock(elapsedSeconds)}</p>
              </div>
            </div>

            {/* Summary Copy & Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5">
              <p className="text-xs sm:text-sm font-medium opacity-80">
                You answered <strong>{correctTotal}</strong> out of <strong>{QUIZ_QUESTIONS.length}</strong> questions accurately and earned{' '}
                <strong>+{earnedTotal} Points</strong>.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={startTest}
                  className="px-4 py-2.5 rounded-xl border border-purple-500/35 text-purple-600 text-xs font-extrabold hover:bg-purple-500/10 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retake (03:00)
                </button>
                <button
                  type="button"
                  onClick={onBackToContent}
                  className="btn-brand-primary px-5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" /> Back to Content Showcase
                </button>
              </div>
            </div>
          </div>

          {/* Question-by-Question Review */}
          <div className="surface-card-light rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-purple-600">
                  Question-by-Question Review
                </h3>
                <p className="text-xs opacity-65 mt-0.5">
                  Inspect your responses alongside verified Module 1 explanations.
                </p>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1.5 inner-tile p-1 rounded-xl border self-start sm:self-center">
                <button
                  type="button"
                  onClick={() => setReviewFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition cursor-pointer tabular-nums ${
                    reviewFilter === 'all' ? 'bg-purple-600 text-white' : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  All ({QUIZ_QUESTIONS.length})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewFilter('correct')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition cursor-pointer tabular-nums ${
                    reviewFilter === 'correct' ? 'bg-purple-600 text-white' : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  Correct ({correctTotal})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewFilter('missed')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition cursor-pointer tabular-nums ${
                    reviewFilter === 'missed' ? 'bg-purple-600 text-white' : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  Missed ({QUIZ_QUESTIONS.length - correctTotal})
                </button>
              </div>
            </div>

            {filteredQuestions.length === 0 ? (
              <div className="inner-tile rounded-2xl border p-6 text-center text-xs font-semibold opacity-70">
                No questions match this filter.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredQuestions.map(({ q, idx }) => {
                  const userAns = answers[idx];
                  const isUnanswered = userAns === undefined;
                  const isRight = userAns === q.correct;
                  return (
                    <div
                      key={idx}
                      className={`inner-tile p-4 sm:p-5 rounded-2xl border ${
                        isRight ? 'border-purple-500/35' : 'border-slate-300/60 dark:border-slate-700/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="space-y-1">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600">
                            {QUESTION_TOPICS[idx] || 'Module 1 Topic'}
                          </span>
                          <p className="text-xs sm:text-sm font-extrabold leading-snug">
                            {q.q}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase shrink-0 inline-flex items-center gap-1 tabular-nums ${
                            isRight ? 'bg-purple-600 text-white' : 'bg-slate-500/15 opacity-80'
                          }`}
                        >
                          {isRight ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" /> +25 PTS
                            </>
                          ) : isUnanswered ? (
                            <>
                              <Clock className="w-3 h-3" /> Unanswered
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3" /> Missed
                            </>
                          )}
                        </span>
                      </div>

                      <p className="text-xs mt-1.5">
                        <span className="opacity-70">Your selection: </span>
                        <span className={`font-bold ${isRight ? 'text-purple-600' : ''}`}>
                          {userAns !== undefined ? q.options[userAns] : 'Not answered'}
                        </span>
                      </p>
                      {!isRight && (
                        <p className="text-xs mt-1 font-bold text-purple-600">
                          Correct answer: {q.options[q.correct]}
                        </p>
                      )}
                      <p className="text-[11px] opacity-75 mt-2.5 pt-2.5 border-t leading-relaxed" style={{ borderColor: 'var(--border-subtle)' }}>
                        {q.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
};
