import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Info,
  Lock,
  RefreshCw,
  Scan,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type { ApplicationTheme } from '../../types';
import { getModuleById } from '../../content/techpubs';
import {
  completeModuleStage,
  getEarnedModulePoints,
  getModuleProgressPercent,
  getModuleProgressRecord,
  getModuleRewardConfig,
  incrementActivityAttempt,
  markModuleStarted,
  markToolExplored,
  markTopicExplored,
  type ActiveModuleStageNumber,
  type ModuleProgressRecord,
} from '../../services/moduleProgressService';
import { soundEngine } from '../../utils/soundEngine';
import { ModuleOverview } from './ModuleOverview';
import { Stage1Content } from './stages/Stage1Content';
import { Stage2Tools } from './stages/Stage2Tools';
import { Stage3Activity } from './stages/Stage3Activity';
import { Stage4Quiz } from './stages/Stage4Quiz';
import { LockedStageModal, type LockedStageInfo } from './stages/LockedStageModal';
import './ModuleWorkspace.css';

interface ModuleLearningPageProps {
  theme: ApplicationTheme;
  moduleId: string;
  onBackToModules: () => void;
}

const LOCKED_STAGES: LockedStageInfo[] = [
  {
    stageNumber: 5,
    title: 'AR Approach',
    subtitle: 'Spatial 3D CAD Overlay',
    description:
      'Augmented Reality spatial overlays, guided 3D disassembly animations, and field-device step anchors are queued as an upcoming feature for this module.',
  },
  {
    stageNumber: 6,
    title: 'Revision / Review',
    subtitle: 'Active Recall & Summary',
    description:
      'Interactive spaced-repetition flashcards, topic mastery summaries, and downloadable revision packs are queued as an upcoming feature for this module.',
  },
];

export const ModuleLearningPage: React.FC<ModuleLearningPageProps> = ({
  moduleId,
  onBackToModules,
}) => {
  const module = getModuleById(moduleId);

  const [progress, setProgress] = useState<ModuleProgressRecord>(() =>
    getModuleProgressRecord(moduleId)
  );
  const [showSyllabus, setShowSyllabus] = useState(false);
  const [activeStage, setActiveStage] = useState<ActiveModuleStageNumber>(1);
  const [stageDirection, setStageDirection] = useState<1 | -1>(1);
  const [activeTopicIndex, setActiveTopicIndex] = useState<number>(0);
  const [rewardNotice, setRewardNotice] = useState<string | null>(null);
  const [lockedModalStage, setLockedModalStage] = useState<LockedStageInfo | null>(null);

  useEffect(() => {
    const rec = markModuleStarted(moduleId);
    setProgress(rec);
    setShowSyllabus(false);
    setActiveStage(1);
    setRewardNotice(null);
    setLockedModalStage(null);

    let initialTopicIdx = 0;
    if (module) {
      try {
        const storedTopicId = window.sessionStorage.getItem(`x2-selected-topic-${moduleId}`);
        if (storedTopicId) {
          const foundIdx = module.topics.findIndex((t) => t.id === storedTopicId);
          if (foundIdx >= 0) initialTopicIdx = foundIdx;
          window.sessionStorage.removeItem(`x2-selected-topic-${moduleId}`);
        }
      } catch {
        // ignore storage errors
      }
    }
    setActiveTopicIndex(initialTopicIdx);
  }, [moduleId]);

  if (!module) {
    return (
      <main className="x2-modules-shell min-h-screen pt-28 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="x2-grad-surface rounded-2xl p-8 space-y-4 text-center">
            <h1 className="text-2xl font-bold">Module Not Found</h1>
            <p className="text-sm x2-muted">
              The requested module ({moduleId}) could not be located in the curriculum.
            </p>
            <button
              type="button"
              onClick={onBackToModules}
              className="x2-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Growth Cycle
            </button>
          </div>
        </div>
      </main>
    );
  }

  const activeTopic = module.topics[activeTopicIndex] ?? module.topics[0];
  const rewardConfig = getModuleRewardConfig(module.id);
  const earnedPoints = getEarnedModulePoints(progress);
  const progressPercent = getModuleProgressPercent(progress);

  const switchStage = (nextStage: ActiveModuleStageNumber) => {
    if (nextStage === activeStage) return;
    soundEngine.playTabSwitch();
    setStageDirection(nextStage > activeStage ? 1 : -1);
    setActiveStage(nextStage);
    setShowSyllabus(false);
  };

  const handleSelectTopic = (idx: number) => {
    if (idx < 0 || idx >= module.topics.length) return;
    soundEngine.playClick();
    setActiveTopicIndex(idx);
    const topic = module.topics[idx];
    if (topic) {
      setProgress(markTopicExplored(module.id, topic.id));
    }
  };

  const handleExploreTopic = (topicId: string) => {
    setProgress(markTopicExplored(module.id, topicId));
  };

  const handleExploreTool = (toolId: string) => {
    setProgress(markToolExplored(module.id, toolId));
  };

  const handleActivityAttempt = () => {
    setProgress(incrementActivityAttempt(module.id));
  };

  const handleCompleteStage = (
    stage: ActiveModuleStageNumber,
    options?: { quizScore?: number; quizPassed?: boolean }
  ) => {
    const result = completeModuleStage(module.id, stage, {
      topicId: activeTopic?.id,
      ...options,
    });
    setProgress(result.record);
    if (result.pointsAwarded > 0) {
      soundEngine.playPointsEarned();
      setRewardNotice(
        `+${result.pointsAwarded} PTS earned for Stage ${stage}! Total: ${result.newHeaderTotal.toLocaleString()} PTS`
      );
      window.setTimeout(() => setRewardNotice(null), 4200);
    }
  };

  const activeStageTabs: {
    stage: ActiveModuleStageNumber;
    shortLabel: string;
    points: number;
    icon: React.ReactNode;
  }[] = [
    {
      stage: 1,
      shortLabel: 'Learn',
      points: rewardConfig.stage1,
      icon: <BookOpen className="w-3.5 h-3.5" />,
    },
    {
      stage: 2,
      shortLabel: 'Tools Used',
      points: rewardConfig.stage2,
      icon: <Wrench className="w-3.5 h-3.5" />,
    },
    {
      stage: 3,
      shortLabel: 'Activity',
      points: rewardConfig.stage3,
      icon: <Cpu className="w-3.5 h-3.5" />,
    },
    {
      stage: 4,
      shortLabel: 'Quiz',
      points: rewardConfig.stage4,
      icon: <BrainCircuit className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <main className="x2-modules-shell min-h-screen pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          {/* Compact Top Player Bar */}
          <div className="x2-grad-surface rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={onBackToModules}
                className="x2-btn-secondary px-2.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-purple-600" />
                <span>Growth Cycle</span>
              </button>

              <span className="x2-badge-purple px-2 py-0.5 rounded-md text-xs font-bold shrink-0">
                {module.code}
              </span>
              <h1 className="text-sm sm:text-base font-bold truncate max-w-[260px] sm:max-w-md text-slate-900">
                {module.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <div className="x2-tile rounded-xl px-3 py-1.5 flex items-center gap-2.5">
                <div className="w-24 h-2 rounded-full bg-purple-500/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-purple-600 via-violet-500 to-cyan-500 transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="tabular-nums text-[11px] text-purple-700">{progressPercent}%</span>
              </div>

              <span className="x2-badge-purple px-2.5 py-1.5 rounded-xl inline-flex items-center gap-1.5 text-[11px] tabular-nums">
                <Award className="w-3.5 h-3.5" />
                {earnedPoints}/{rewardConfig.total} PTS
              </span>

              <button
                type="button"
                onClick={() => setShowSyllabus((s) => !s)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 border cursor-pointer transition ${
                  showSyllabus ? 'x2-btn-primary' : 'x2-btn-secondary'
                }`}
              >
                <Info className="w-3.5 h-3.5" />
                <span>{showSyllabus ? 'Player' : 'Syllabus'}</span>
              </button>
            </div>
          </div>

          {/* Floating Achievement Toast (Brand Purple) */}
          <AnimatePresence>
            {rewardNotice && (
                <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                role="status"
                className="rounded-xl border border-purple-500/50 bg-gradient-to-r from-purple-500/15 via-violet-500/10 to-cyan-500/15 text-purple-900 px-4 py-2.5 text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm"
              >
                <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
                <span>{rewardNotice}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {showSyllabus ? (
            <ModuleOverview
              module={module}
              rewardConfig={rewardConfig}
              progress={progress}
              onStartModule={(stage = 1, topicIdx) => {
                if (typeof topicIdx === 'number') setActiveTopicIndex(topicIdx);
                setActiveStage(stage);
                setShowSyllabus(false);
              }}
            />
          ) : (
            <div className="space-y-4">
              {/* 6-Stage Progression Stepper (4 Active + 2 Locked) */}
              <nav
                aria-label="Learning stages"
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
              >
                {activeStageTabs.map((tab) => {
                  const isActive = activeStage === tab.stage;
                  const isDone = progress.completedStages.includes(tab.stage);
                  return (
                    <button
                      key={tab.stage}
                      type="button"
                      onClick={() => switchStage(tab.stage)}
                      className={`x2-node-card rounded-2xl p-2.5 text-left flex items-center justify-between gap-2 cursor-pointer ${
                        isActive
                          ? 'x2-btn-primary x2-node-active-halo'
                          : isDone
                            ? 'is-completed'
                            : 'is-available'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`p-1.5 rounded-lg shrink-0 ${
                            isActive ? 'bg-white/20 text-white' : isDone ? 'bg-emerald-500/15 text-emerald-700' : 'x2-badge-purple'
                          }`}
                        >
                          {tab.icon}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`text-[10px] font-bold uppercase tracking-wider ${
                              isActive ? 'text-white/85' : 'x2-muted'
                            }`}
                          >
                            Stage {tab.stage}
                          </div>
                          <div className="text-xs font-bold truncate">{tab.shortLabel}</div>
                        </div>
                      </div>
                      {isDone ? (
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isActive ? 'text-white' : 'text-emerald-600'
                          }`}
                        />
                      ) : (
                        <span
                          className={`text-[10px] font-bold shrink-0 ${
                            isActive ? 'text-white/90' : 'text-purple-700'
                          }`}
                        >
                          +{tab.points}
                        </span>
                      )}
                    </button>
                  );
                })}

                {LOCKED_STAGES.map((locked) => (
                  <button
                    key={locked.stageNumber}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setLockedModalStage(locked);
                    }}
                    className="x2-tile rounded-xl p-2.5 text-left border border-dashed opacity-75 hover:opacity-100 hover:border-purple-500/50 transition flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="p-1.5 rounded-lg x2-surface x2-muted shrink-0">
                        {locked.stageNumber === 5 ? (
                          <Scan className="w-3.5 h-3.5" />
                        ) : (
                          <RefreshCw className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider x2-muted flex items-center gap-1">
                          Stage {locked.stageNumber}
                        </div>
                        <div className="text-xs font-bold truncate">{locked.title}</div>
                      </div>
                    </div>
                    <Lock className="w-3.5 h-3.5 x2-muted shrink-0" />
                  </button>
                ))}
              </nav>

              {/* Animated Active Stage Viewport */}
              <AnimatePresence mode="wait" custom={stageDirection}>
                <motion.div
                  key={`stage-${activeStage}-${activeTopic.id}`}
                  custom={stageDirection}
                  initial={{ opacity: 0, x: stageDirection * 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: stageDirection * -18 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeStage === 1 && (
                    <Stage1Content
                      module={module}
                      activeTopicIndex={activeTopicIndex}
                      exploredTopicIds={progress.exploredTopicIds}
                      isStageCompleted={progress.completedStages.includes(1)}
                      rewardPoints={rewardConfig.stage1}
                      onSelectTopicIndex={handleSelectTopic}
                      onExploreTopic={handleExploreTopic}
                      onCompleteStage={() => handleCompleteStage(1)}
                      onNextStage={() => switchStage(2)}
                    />
                  )}

                  {activeStage === 2 && (
                    <Stage2Tools
                      module={module}
                      activeTopic={activeTopic}
                      exploredToolIds={progress.exploredToolIds}
                      isStageCompleted={progress.completedStages.includes(2)}
                      rewardPoints={rewardConfig.stage2}
                      onExploreTool={handleExploreTool}
                      onCompleteStage={() => handleCompleteStage(2)}
                      onNextStage={() => switchStage(3)}
                    />
                  )}

                  {activeStage === 3 && (
                    <Stage3Activity
                      module={module}
                      isStageCompleted={progress.completedStages.includes(3)}
                      rewardPoints={rewardConfig.stage3}
                      initialAttempts={progress.activityAttempts}
                      onAttempt={handleActivityAttempt}
                      onCompleteStage={() => handleCompleteStage(3)}
                      onNextStage={() => switchStage(4)}
                    />
                  )}

                  {activeStage === 4 && (
                    <Stage4Quiz
                      module={module}
                      isStageCompleted={progress.completedStages.includes(4)}
                      bestScore={progress.quizBestScore}
                      rewardPoints={rewardConfig.stage4}
                      onCompleteQuiz={(score, passed) =>
                        handleCompleteStage(4, { quizScore: score, quizPassed: passed })
                      }
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>

        <LockedStageModal stage={lockedModalStage} onClose={() => setLockedModalStage(null)} />
      </main>
    </MotionConfig>
  );
};

export default ModuleLearningPage;
