import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock3,
  FileText,
  Lock,
  PenTool,
  Play,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type { ApplicationTheme } from '../../types';
import type { LearningModuleSpec } from '../../types/techPubs';
import {
  AUTHOR_MODULES,
  FOUNDATION_MODULES,
  ILLUSTRATOR_MODULES,
} from '../../content/techpubs';
import { ModuleVisualThumbnail } from '../techpubs/TechnicalDiagrams';
import {
  getEarnedModulePoints,
  getModuleProgressPercent,
  getModuleProgressRecord,
  getModuleRewardConfig,
  MODULES_PROGRESS_UPDATED_EVENT,
  type ActiveModuleStageNumber,
  type ModuleProgressRecord,
} from '../../services/moduleProgressService';
import { soundEngine } from '../../utils/soundEngine';
import './ModuleWorkspace.css';

interface ModuleDiscoveryPageProps {
  theme: ApplicationTheme;
  onBackToDashboard: () => void;
  onOpenModule: (moduleId: string) => void;
  onOpenPlayground: () => void;
}

type ModuleNodeState = 'locked' | 'available' | 'active' | 'completed';

const STAGE_CHIPS: { num: number; label: string; lockedFeature?: boolean }[] = [
  { num: 1, label: 'Learn' },
  { num: 2, label: 'Tools' },
  { num: 3, label: 'Activity' },
  { num: 4, label: 'Quiz' },
  { num: 5, label: 'AR', lockedFeature: true },
  { num: 6, label: 'Review', lockedFeature: true },
];

function computeNodeState(
  mod: LearningModuleSpec,
  indexInTrack: number,
  trackModules: LearningModuleSpec[],
  allRecords: Record<string, ModuleProgressRecord>,
  isFoundationTrack: boolean
): { state: ModuleNodeState; unlockHint?: string } {
  const rec = allRecords[mod.id] ?? getModuleProgressRecord(mod.id);
  const percent = getModuleProgressPercent(rec);

  if (percent === 100) return { state: 'completed' };
  if (rec.started || rec.completedStages.length > 0) return { state: 'active' };


  // Guided progression: only the first foundation module starts available.
  if (isFoundationTrack && indexInTrack === 0) {
    return { state: 'available' };
  }

  if (!isFoundationTrack && indexInTrack === 0) {
    const mod01Rec = allRecords['mod-01'] ?? getModuleProgressRecord('mod-01');
    if (getModuleProgressPercent(mod01Rec) === 100) {
      return { state: 'available' };
    }
    return { state: 'locked', unlockHint: 'Complete MOD-01 to unlock this path' };
  }

  const prevMod = trackModules[indexInTrack - 1];
  const prevRec = allRecords[prevMod.id] ?? getModuleProgressRecord(prevMod.id);
  if (getModuleProgressPercent(prevRec) === 100) {
    return { state: 'available' };
  }

  return {
    state: 'locked',
    unlockHint: `Complete ${prevMod.code} to continue`,
  };
}

function ProgressRing({
  percent,
  state,
  size = 50,
}: {
  percent: number;
  state: ModuleNodeState;
  size?: number;
}) {
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  const strokeColor =
    state === 'completed'
      ? '#633394'
      : state === 'active'
        ? '#7C3AED'
        : state === 'available'
          ? '#8B5CF6'
          : 'rgba(148,163,184,0.3)';

  return (
    <svg width={size} height={size} className="-rotate-90 shrink-0" aria-hidden="true">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.14}
        strokeWidth={strokeWidth}
      />
      {percent > 0 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      )}
    </svg>
  );
}

export const ModuleDiscoveryPage: React.FC<ModuleDiscoveryPageProps> = ({
  onBackToDashboard,
  onOpenModule,
  onOpenPlayground,
}) => {
  const [refreshTick, setRefreshTick] = useState(0);
  const [selectedModuleId, setSelectedModuleId] = useState<string>('');
  const [unlockAllModules, setUnlockAllModules] = useState<boolean>(false);

  useEffect(() => {
    const handleUpdate = () => setRefreshTick((t) => t + 1);
    window.addEventListener(MODULES_PROGRESS_UPDATED_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener(MODULES_PROGRESS_UPDATED_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const allModules = useMemo(
    () => [...FOUNDATION_MODULES, ...ILLUSTRATOR_MODULES, ...AUTHOR_MODULES],
    []
  );

  const progressByModule = useMemo(() => {
    void refreshTick;
    const map: Record<string, ModuleProgressRecord> = {};
    allModules.forEach((m) => {
      map[m.id] = getModuleProgressRecord(m.id);
    });
    return map;
  }, [allModules, refreshTick]);

  const launchModule = (moduleId: string, topicId?: string) => {
    soundEngine.playTabSwitch();
    if (topicId) {
      try {
        window.sessionStorage.setItem(`x2-selected-topic-${moduleId}`, topicId);
      } catch {
        // ignore storage errors
      }
    }
    onOpenModule(moduleId);
  };


  const renderModuleInspector = (
    mod: LearningModuleSpec,
    state: ModuleNodeState,
    unlockHint?: string
  ) => {
    const rec = progressByModule[mod.id] ?? getModuleProgressRecord(mod.id);
    const reward = getModuleRewardConfig(mod.id);
    const earned = getEarnedModulePoints(rec);
    const percent = getModuleProgressPercent(rec);

    return (
      <motion.div
        key={`inspector-${mod.id}`}
        initial={{ opacity: 0, y: -6, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -6, scale: 0.985 }}
        transition={{ duration: 0.2 }}
        className="x2-grad-surface rounded-2xl p-4 sm:p-5 border-purple-500/45 space-y-4 mt-2.5"
      >
        <div className="grid md:grid-cols-[1fr_180px] gap-4 items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="x2-badge-purple px-2 py-0.5 rounded-md">
                {mod.code}
              </span>

              <span className="x2-tile px-2 py-0.5 rounded-md x2-muted inline-flex items-center gap-1">
                <Clock3 className="w-3 h-3" />
                {mod.estimatedMinutes ?? 40}m
              </span>

              <span className="x2-badge-purple px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                <Award className="w-3 h-3" />
                {earned}/{reward.total} PTS
              </span>

              <span className="x2-muted">{percent}% Complete</span>
            </div>

            <h3 className="text-base sm:text-lg font-bold leading-snug">
              {mod.title}
            </h3>

            <p className="text-xs x2-muted leading-relaxed">
              {mod.shortDescription}
            </p>
          </div>

          <div className="x2-tile rounded-xl p-2 hidden md:block">
            <ModuleVisualThumbnail
              kind={mod.visualKind}
              className="w-full h-18"
            />
          </div>
        </div>

        {/* 6-Stage Mini Progression Strip */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {STAGE_CHIPS.map((chip) => {
            const done =
              !chip.lockedFeature &&
              rec.completedStages.includes(
                chip.num as ActiveModuleStageNumber
              );

            return (
              <div
                key={chip.num}
                className={`rounded-lg px-2 py-1.5 text-[10px] font-bold border flex items-center justify-between gap-1 ${chip.lockedFeature
                  ? 'x2-tile x2-muted opacity-65 border-dashed'
                  : done
                    ? 'border-purple-500 bg-purple-600 text-white'
                    : 'x2-tile x2-muted'
                  }`}
              >
                <span className="truncate">
                  {chip.num}. {chip.label}
                </span>

                {chip.lockedFeature ? (
                  <Lock className="w-2.5 h-2.5 shrink-0" />
                ) : done ? (
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Topics Under Module */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider x2-muted">
            <span>Topics ({mod.topics.length})</span>
            <span>
              {rec.exploredTopicIds.length}/{mod.topics.length} explored
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
            {mod.topics.map((topic) => {
              const explored = rec.exploredTopicIds.includes(topic.id);
              const isTopicPending = topic.status === 'in-progress';

              return (
                <button
                  key={topic.id}
                  type="button"
                  disabled={state === 'locked'}
                  onClick={() => launchModule(mod.id, topic.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold border transition inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${explored
                    ? 'border-purple-500/45 bg-purple-500/10 text-purple-700'
                    : 'x2-tile hover:border-purple-500/60'
                    }`}
                >
                  {isTopicPending ? (
                    <Lock className="w-3 h-3 text-amber-500 shrink-0" />
                  ) : explored ? (
                    <CheckCircle2 className="w-3 h-3 text-purple-600 shrink-0" />
                  ) : (
                    <BookOpen className="w-3 h-3 text-purple-500 shrink-0" />
                  )}

                  <span className="truncate max-w-[190px]">
                    {topic.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Footer */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t"
          style={{ borderColor: 'var(--tp-border)' }}
        >
          {state === 'locked' ? (
            <div className="flex items-center gap-2 text-xs font-bold text-amber-600">
              <Lock className="w-4 h-4" />
              <span>
                {unlockHint ?? 'Locked until prior module is completed'}
              </span>
            </div>
          ) : (
            <span className="text-[11px] x2-muted font-semibold">
              Learn · Tools · Activity · Quiz · AR · Review
            </span>
          )}

          {state !== 'locked' ? (
            <button
              type="button"
              onClick={() => launchModule(mod.id)}
              className="x2-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />

              <span>
                {state === 'completed'
                  ? 'Review Module'
                  : state === 'active'
                    ? 'Continue Module'
                    : 'Start Module'}
              </span>

              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>
      </motion.div>
    );
  };


  const renderTrackRail = (
    title: string,
    subtitle: string,
    icon: React.ReactNode,
    modules: LearningModuleSpec[],
    staggerOffset: boolean,
    isFoundationTrack: boolean
  ) => {
    return (
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl border x2-badge-purple">{icon}</span>
            <div>
              <h2 className="text-base sm:text-lg font-bold leading-tight">{title}</h2>
              <p className="text-xs x2-muted">{subtitle}</p>
            </div>
          </div>
          <span className="text-[11px] font-bold x2-badge-purple px-2.5 py-1 rounded-lg">
            {modules.filter((m) => getModuleProgressPercent(progressByModule[m.id]) === 100).length}/
            {modules.length} Done
          </span>
        </div>

        {/* Stepping Path Spine */}
        <div className={`relative ${staggerOffset ? 'pl-5 sm:pl-0' : ''} space-y-3`}>
          {staggerOffset && (
            <div
              aria-hidden="true"
              className="absolute left-[29px] sm:left-1/2 sm:-translate-x-1/2 top-6 bottom-6 w-0.5 rounded-full pointer-events-none"
              style={{ backgroundColor: 'var(--tp-border)' }}
            />
          )}

          {modules.map((mod, idx) => {
            const computed = computeNodeState(
              mod,
              idx,
              modules,
              progressByModule,
              isFoundationTrack
            );
            const state: ModuleNodeState =
              unlockAllModules && computed.state === 'locked' ? 'available' : computed.state;
            const unlockHint = unlockAllModules ? undefined : computed.unlockHint;
            const rec = progressByModule[mod.id];
            const percent = getModuleProgressPercent(rec);
            const isSelected = selectedModuleId === mod.id;
            const alignRight = staggerOffset && idx % 2 === 1;

            return (
              <div key={mod.id} className="relative">
                <div
                  className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-3 ${staggerOffset && alignRight ? 'sm:flex-row-reverse' : ''
                    }`}
                >
                  <div className={staggerOffset ? 'sm:w-[calc(50%-28px)]' : 'w-full'}>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedModuleId(isSelected ? '' : mod.id);
                      }}
                      className={`x2-node-card w-full text-left p-3.5 flex items-center gap-3.5 cursor-pointer ${
                        state === 'completed'
                          ? 'is-completed'
                          : state === 'active'
                            ? 'is-active'
                            : state === 'available'
                              ? 'is-available'
                              : 'is-locked'
                      } ${isSelected ? 'is-selected' : ''}`}
                    >
                      {/* Progress Ring + State Icon */}
                      <div className="relative flex items-center justify-center shrink-0">
                        <ProgressRing percent={percent} state={state} size={48} />
                        <span
                          className={`absolute w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${state === 'completed'
                            ? 'bg-gradient-to-br from-emerald-500 to-purple-600 text-white shadow-sm'
                            : state === 'active'
                              ? 'bg-gradient-to-br from-purple-600 to-cyan-500 text-white x2-pulse-ring'
                              : state === 'available'
                                ? 'x2-badge-purple'
                                : 'bg-slate-200/80 text-slate-500'
                            }`}
                        >
                          {state === 'completed' ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : state === 'locked' ? (
                            <Lock className="w-3.5 h-3.5" />
                          ) : (
                            <span>{String(idx + 1).padStart(2, '0')}</span>
                          )}
                        </span>
                      </div>

                      {/* Concise Module Metadata */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
                            {mod.code} · {mod.topics.length} Topics
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${state === 'completed'
                              ? 'bg-emerald-500/15 text-emerald-700 border border-emerald-500/30'
                              : state === 'active'
                                ? 'x2-badge-purple'
                                : state === 'locked'
                                  ? 'bg-slate-200/70 text-slate-500'
                                  : 'bg-purple-500/10 text-purple-700'
                              }`}
                          >
                            {state === 'completed'
                              ? 'Completed'
                              : state === 'active'
                                ? `Active · ${rec.completedStages.length}/4`
                                : state === 'locked'
                                  ? 'Locked'
                                  : 'Ready'}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold leading-snug truncate text-slate-900">
                          {mod.title}
                        </h3>

                        {/* Compact 4-stage indicator bar */}
                        <div className="flex items-center gap-1 pt-0.5" aria-hidden="true">
                          {[1, 2, 3, 4].map((st) => {
                            const stageDone = rec.completedStages.includes(st as ActiveModuleStageNumber);
                            return (
                              <span
                                key={st}
                                className={`h-1.5 flex-1 rounded-full transition-colors ${
                                  stageDone
                                    ? 'bg-gradient-to-r from-purple-600 to-cyan-500'
                                    : state === 'locked'
                                      ? 'bg-slate-200'
                                      : 'bg-purple-200/70'
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {state !== 'locked' && (
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            launchModule(mod.id);
                          }}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              launchModule(mod.id);
                            }
                          }}
                          title={`Open ${mod.code}`}
                          aria-label={`Open ${mod.title}`}
                          className="p-2 rounded-xl x2-btn-primary shrink-0 cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </button>
                  </div>

                  {staggerOffset && (
                    <div
                      aria-hidden="true"
                      className={`hidden sm:flex w-4 h-4 rounded-full border-2 shrink-0 z-10 ${state === 'completed' || state === 'active'
                        ? 'bg-purple-600 border-white shadow-sm'
                        : state === 'available'
                          ? 'bg-purple-200 border-purple-500'
                          : 'bg-slate-200 border-slate-400'
                        }`}
                    />
                  )}

                  {staggerOffset && <div className="hidden sm:block sm:w-[calc(50%-28px)]" />}
                </div>

                <AnimatePresence initial={false}>
                  {isSelected && renderModuleInspector(mod, state, unlockHint)}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="x2-modules-shell min-h-screen pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          {/* Clean Top Command Bar */}
          <div className="x2-grad-surface rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="x2-btn-secondary px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-purple-600" />
              <span>Dashboard</span>
            </button>

            <div className="text-center">
              <div className="text-[10px] font-bold uppercase tracking-widest text-purple-600">
                X2-iDoc Curriculum
              </div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                Growth Cycle
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setUnlockAllModules((prev) => !prev);
                }}
                aria-pressed={unlockAllModules}
                title={unlockAllModules ? 'Restore guided module locking' : 'Unlock all modules'}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                  unlockAllModules ? 'x2-btn-primary' : 'x2-btn-secondary'
                }`}
              >
                {unlockAllModules ? (
                  <>
                    <Unlock className="w-3.5 h-3.5" />
                    <span>All Unlocked</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-purple-600" />
                    <span>Unlock All</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onOpenPlayground}
                className="x2-btn-primary px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PenTool className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Playground</span>
              </button>
            </div>
          </div>

          {/* 1. COMMON FOUNDATION GROWTH CYCLE */}
          <div className="x2-grad-surface rounded-3xl p-5 sm:p-6">
            {renderTrackRail(
              'Common Foundation Core',
              'Essential engineering documentation core',
              <Sparkles className="w-4 h-4" />,
              FOUNDATION_MODULES,
              true,
              true
            )}
          </div>

          {/* VISUAL GROWTH CYCLE BRANCH CONNECTOR */}
          <div className="flex flex-col items-center justify-center py-0.5" aria-hidden="true">
            <div className="px-4 py-1.5 rounded-full x2-badge-purple text-[11px] font-bold uppercase tracking-wider shadow-sm">
              Specialization Paths
            </div>
            <svg viewBox="0 0 400 32" className="w-72 h-8 text-purple-500/60">
              <path
                d="M200 0 V12 C200 20 90 12 90 32 M200 12 C200 20 310 12 310 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="x2-dash-flow"
              />
            </svg>
          </div>

          {/* 2. SPECIALIZATION TRACKS: ILLUSTRATOR & AUTHOR */}
          <div className="grid lg:grid-cols-2 gap-6 items-start">
            <div className="x2-grad-illustrator rounded-3xl p-5 sm:p-6 shadow-sm">
              {renderTrackRail(
                'Technical Illustrator',
                'CAD geometry, isometric views & 3D publishing',
                <PenTool className="w-4 h-4 text-cyan-600" />,
                ILLUSTRATOR_MODULES,
                false,
                false
              )}
            </div>

            <div className="x2-grad-author rounded-3xl p-5 sm:p-6 shadow-sm">
              {renderTrackRail(
                'Technical Author',
                'STE, XML/CCMS authoring & manual QA',
                <FileText className="w-4 h-4 text-purple-600" />,
                AUTHOR_MODULES,
                false,
                false
              )}
            </div>
          </div>
        </div>
      </main>
    </MotionConfig>
  );
};

export default ModuleDiscoveryPage;
