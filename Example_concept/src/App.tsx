import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Lock,
  RefreshCw,
  Scan,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { Header } from './components/Header';
import { LockedStageModal } from './components/LockedStageModal';
import { Stage1Content, TopicKey } from './components/Stage1Content';
import { Stage2Tools } from './components/Stage2Tools';
import { Stage3Activity } from './components/Stage3Activity';
import { Stage4Quiz } from './components/Stage4Quiz';
import { soundEngine } from './utils/soundEngine';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('x2_theme') === 'dark' ? 'dark' : 'light';
    }
    return 'light';
  });
  const [points, setPoints] = useState(0);
  const [completedStages, setCompletedStages] = useState<Set<number>>(new Set());
  const [activeStage, setActiveStage] = useState<1 | 2 | 3 | 4>(1);
  const [activeSubtopic, setActiveSubtopic] = useState<number | '1-detail'>(1);
  const [exploredTopics, setExploredTopics] = useState<Set<TopicKey>>(() => new Set());
  const [lockedModalStage, setLockedModalStage] = useState<5 | 6 | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const htmlEl = document.documentElement;
    if (theme === 'dark') {
      htmlEl.classList.add('dark');
    } else {
      htmlEl.classList.remove('dark');
    }
    localStorage.setItem('x2_theme', theme);
  }, [theme]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  const addPoints = useCallback(
    (pts: number, msg?: string) => {
      setPoints((p) => p + pts);
      if (pts > 0) {
        soundEngine.playPointsEarned();
      }
      if (msg) showToast(msg);
    },
    [showToast]
  );

  const handleToggleTheme = () => {
    soundEngine.playClick();
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    showToast(next === 'dark' ? 'Dark theme enabled' : 'Light CAD theme enabled');
  };

  const handleCompleteStage = (stageNum: 1 | 2 | 3, pts: number, nextStage: 2 | 3 | 4) => {
    if (!completedStages.has(stageNum)) {
      const next = new Set(completedStages);
      next.add(stageNum);
      setCompletedStages(next);
      addPoints(pts, `Stage ${stageNum} completed! +${pts} PTS`);
    } else {
      soundEngine.playTabSwitch();
      showToast(`Moving to Stage ${nextStage}`);
    }
    setActiveStage(nextStage);
  };

  const handleCompleteQuiz = useCallback(
    (earnedPts: number, msg: string) => {
      setCompletedStages((prev) => {
        const next = new Set(prev);
        next.add(4);
        return next;
      });
      if (earnedPts > 0) {
        addPoints(earnedPts, msg);
      } else {
        showToast(msg);
      }
    },
    [addPoints, showToast]
  );

  const doneCount = [1, 2, 3, 4].filter((s) => completedStages.has(s)).length;
  const progressPct = Math.round((doneCount / 4) * 100);

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        points={points}
        onAddPoints={addPoints}
        onNavigateHome={() => {
          setActiveStage(1);
          setActiveSubtopic(1);
        }}
        onShowToast={showToast}
      />

      {/* Floating Toast Feedback Banner */}
      {toastMessage && (
        <div
          className="fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-2xl border shadow-xl text-xs font-bold flex items-center gap-2.5 transition-all"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'rgba(124, 58, 237, 0.4)',
            color: 'var(--text-main)',
          }}
        >
          <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Module Hero Banner */}
        <section className="hero-glow-light rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-purple-500/12 text-purple-600 border border-purple-500/25">
                  MOD-01 • FOUNDATION MODULE
                </span>
                <span className="px-3 py-1 rounded-full text-[11px] font-bold inner-tile border opacity-80">
                  40 MIN • INTERACTIVE WORKSPACE
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                Introduction to Technical Documentation
              </h1>
              <p className="text-xs sm:text-sm opacity-75 leading-relaxed">
                Learn how engineering data becomes clear, safe, and structured information across global industries—through interactive content, related tools, hands-on activities, and a timed knowledge quiz.
              </p>
            </div>

            {/* Stage Completion Progress Card */}
            <div className="inner-tile rounded-2xl border p-4 sm:p-5 lg:w-72 shrink-0">
              <div className="flex items-center justify-between text-xs font-extrabold mb-2">
                <span className="opacity-70 uppercase tracking-wider text-[10px]">Core Stages Completed</span>
                <span className="text-purple-600 tabular-nums">{doneCount} / 4</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-purple-500/15 overflow-hidden mb-2.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-600 to-violet-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="text-[11px] opacity-70">
                {doneCount === 4
                  ? 'All 4 Module 1 stages completed!'
                  : `Active: Stage ${activeStage} • ${doneCount} of 4 core stages complete`}
              </p>
            </div>
          </div>
        </section>

        {/* Six-Stage Navigation (4 Active Stages + 2 Locked Slots Visibly Present) */}
        <nav aria-label="Module Stages" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {/* Stage 01 */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTabSwitch();
              setActiveStage(1);
            }}
            className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between gap-2 ${
              activeStage === 1
                ? 'border-purple-600 bg-purple-600 text-white shadow-md'
                : 'surface-card-light hover:border-purple-500'
            }`}
          >
            <div
              className={`flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider ${
                activeStage === 1 ? 'text-white' : 'text-purple-600'
              }`}
            >
              <span>Stage 01</span>
              {completedStages.has(1) ? <CheckCircle2 className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5" />}
            </div>
            <div>
              <p className="text-xs sm:text-sm font-extrabold leading-tight">Content Showcase</p>
              <p className={`text-[10px] mt-0.5 ${activeStage === 1 ? 'opacity-80' : 'opacity-65'}`}>Core topics &amp; cases</p>
            </div>
          </button>

          {/* Stage 02 */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTabSwitch();
              setActiveStage(2);
            }}
            className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between gap-2 ${
              activeStage === 2
                ? 'border-purple-600 bg-purple-600 text-white shadow-md'
                : 'surface-card-light hover:border-purple-500'
            }`}
          >
            <div
              className={`flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider ${
                activeStage === 2 ? 'text-white' : 'text-purple-600'
              }`}
            >
              <span>Stage 02</span>
              {completedStages.has(2) ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Wrench className="w-3.5 h-3.5" />}
            </div>
            <div>
              <p className="text-xs sm:text-sm font-extrabold leading-tight">Tools</p>
              <p className={`text-[10px] mt-0.5 ${activeStage === 2 ? 'opacity-80' : 'opacity-65'}`}>Content-related stack</p>
            </div>
          </button>

          {/* Stage 03 */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTabSwitch();
              setActiveStage(3);
            }}
            className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between gap-2 ${
              activeStage === 3
                ? 'border-purple-600 bg-purple-600 text-white shadow-md'
                : 'surface-card-light hover:border-purple-500'
            }`}
          >
            <div
              className={`flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider ${
                activeStage === 3 ? 'text-white' : 'text-purple-600'
              }`}
            >
              <span>Stage 03</span>
              {completedStages.has(3) ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Cpu className="w-3.5 h-3.5" />}
            </div>
            <div>
              <p className="text-xs sm:text-sm font-extrabold leading-tight">Activity</p>
              <p className={`text-[10px] mt-0.5 ${activeStage === 3 ? 'opacity-80' : 'opacity-65'}`}>Interactive workbench</p>
            </div>
          </button>

          {/* Stage 04 */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTabSwitch();
              setActiveStage(4);
            }}
            className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between gap-2 ${
              activeStage === 4
                ? 'border-purple-600 bg-purple-600 text-white shadow-md'
                : 'surface-card-light hover:border-purple-500'
            }`}
          >
            <div
              className={`flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider ${
                activeStage === 4 ? 'text-white' : 'text-purple-600'
              }`}
            >
              <span>Stage 04</span>
              {completedStages.has(4) ? <CheckCircle2 className="w-3.5 h-3.5" /> : <BrainCircuit className="w-3.5 h-3.5" />}
            </div>
            <div>
              <p className="text-xs sm:text-sm font-extrabold leading-tight">Quiz</p>
              <p className={`text-[10px] mt-0.5 ${activeStage === 4 ? 'opacity-80' : 'opacity-65'}`}>3-min timed test</p>
            </div>
          </button>

          {/* Stage 05 (Locked) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setLockedModalStage(5);
            }}
            className="p-3.5 rounded-2xl border border-dashed text-left transition flex flex-col justify-between gap-2 inner-tile opacity-80 hover:opacity-100 hover:border-purple-500/40"
          >
            <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider opacity-65">
              <span className="flex items-center gap-1">
                <Lock className="w-3 h-3" /> Stage 05
              </span>
              <Scan className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-extrabold leading-tight">AR Approach</p>
              <p className="text-[10px] opacity-60 mt-0.5">Locked • Upcoming</p>
            </div>
          </button>

          {/* Stage 06 (Locked) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setLockedModalStage(6);
            }}
            className="p-3.5 rounded-2xl border border-dashed text-left transition flex flex-col justify-between gap-2 inner-tile opacity-80 hover:opacity-100 hover:border-purple-500/40"
          >
            <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider opacity-65">
              <span className="flex items-center gap-1">
                <Lock className="w-3 h-3" /> Stage 06
              </span>
              <RefreshCw className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-extrabold leading-tight">Revision</p>
              <p className="text-[10px] opacity-60 mt-0.5">Locked • Upcoming</p>
            </div>
          </button>
        </nav>

        {/* Active Stage Panels */}
        {activeStage === 1 && (
          <Stage1Content
            activeSubtopic={activeSubtopic}
            exploredTopics={exploredTopics}
            onChangeSubtopic={(sub) => {
              soundEngine.playTabSwitch();
              setActiveSubtopic(sub);
              if (sub !== 1) {
                setExploredTopics((prev) => {
                  const next = new Set(prev);
                  next.add(sub as TopicKey);
                  return next;
                });
              }
            }}
            onCompleteStage={() => handleCompleteStage(1, 100, 2)}
          />
        )}

        {activeStage === 2 && (
          <Stage2Tools
            onAddPoints={addPoints}
            onCompleteStage={() => handleCompleteStage(2, 100, 3)}
          />
        )}

        {activeStage === 3 && (
          <Stage3Activity
            onAddPoints={addPoints}
            onCompleteStage={() => handleCompleteStage(3, 100, 4)}
          />
        )}

        {activeStage === 4 && (
          <Stage4Quiz
            onCompleteQuiz={handleCompleteQuiz}
            onBackToContent={() => {
              setActiveStage(1);
              setActiveSubtopic(1);
            }}
          />
        )}
      </main>

      <LockedStageModal stageNum={lockedModalStage} onClose={() => setLockedModalStage(null)} />
    </div>
  );
}
