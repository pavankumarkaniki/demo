import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  Cpu,
  Lock,
  RefreshCw,
  Scan,
  Target,
  Wrench,
} from 'lucide-react';
import type { LearningModuleSpec } from '../../types/techPubs';
import type {
  ActiveModuleStageNumber,
  ModuleProgressRecord,
  ModuleRewardConfig,
} from '../../services/moduleProgressService';
import { ModuleVisualThumbnail } from '../techpubs/TechnicalDiagrams';

interface ModuleOverviewProps {
  module: LearningModuleSpec;
  rewardConfig: ModuleRewardConfig;
  progress: ModuleProgressRecord;
  onStartModule: (stage?: ActiveModuleStageNumber, topicIndex?: number) => void;
}

export const ModuleOverview: React.FC<ModuleOverviewProps> = ({
  module,
  rewardConfig,
  progress,
  onStartModule,
}) => {
  const activeStages: {
    stage: ActiveModuleStageNumber;
    title: string;
    subtitle: string;
    points: number;
    icon: React.ReactNode;
  }[] = [
    {
      stage: 1,
      title: 'Stage 1 — Learn',
      subtitle: `${module.topics.length} structured topics, visual diagrams & key concepts`,
      points: rewardConfig.stage1,
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      stage: 2,
      title: 'Stage 2 — Tools Used',
      subtitle: 'Software toolchain, inputs, outputs & pipeline steps',
      points: rewardConfig.stage2,
      icon: <Wrench className="w-4 h-4" />,
    },
    {
      stage: 3,
      title: 'Stage 3 — Activity',
      subtitle: 'Hands-on sequence, classify, match, hotspot or audit exercise',
      points: rewardConfig.stage3,
      icon: <Cpu className="w-4 h-4" />,
    },
    {
      stage: 4,
      title: 'Stage 4 — Quiz',
      subtitle: '10-question timed assessment with results summary at the end',
      points: rewardConfig.stage4,
      icon: <BrainCircuit className="w-4 h-4" />,
    },
  ];

  const lockedStages = [
    {
      stage: 5,
      title: 'Stage 5 — AR Approach',
      subtitle: 'Spatial 3D CAD overlay & field work-instruction preview (Upcoming)',
      icon: <Scan className="w-4 h-4" />,
    },
    {
      stage: 6,
      title: 'Stage 6 — Revision / Review',
      subtitle: 'Active-recall flashcards & final mastery summary (Upcoming)',
      icon: <RefreshCw className="w-4 h-4" />,
    },
  ];

  const categoryLabel =
    module.category === 'foundation'
      ? 'Common Foundation'
      : module.category === 'illustrator'
        ? 'Technical Illustrator'
        : 'Technical Author';

  return (
    <section className="x2-surface rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="grid lg:grid-cols-[1fr_240px] gap-5 items-center">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="x2-badge-purple px-2.5 py-0.5 rounded-md">{module.code}</span>
            <span className="x2-tile px-2.5 py-0.5 rounded-md x2-muted uppercase">{categoryLabel}</span>
            <span className="inline-flex items-center gap-1 x2-tile px-2.5 py-0.5 rounded-md x2-muted">
              <Clock3 className="w-3.5 h-3.5" /> {module.estimatedMinutes ?? 45} min
            </span>
            <span className="inline-flex items-center gap-1 x2-badge-purple px-2.5 py-0.5 rounded-md">
              <Award className="w-3.5 h-3.5" /> {rewardConfig.total} PTS
            </span>
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-bold">{module.title}</h2>
            <p className="text-xs sm:text-sm x2-muted mt-1 leading-relaxed max-w-3xl">
              {module.shortDescription}
            </p>
          </div>
        </div>

        <div className="x2-tile rounded-xl p-3">
          <ModuleVisualThumbnail kind={module.visualKind} className="w-full h-24" />
        </div>
      </div>

      {/* Learning Outcomes & Topics */}
      <div className="grid md:grid-cols-2 gap-4 pt-3 border-t" style={{ borderColor: 'var(--tp-border)' }}>
        <div className="x2-tile rounded-xl p-4 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-purple-600 dark:text-purple-400">
            <Target className="w-4 h-4" /> Learning Outcomes
          </h3>
          <ul className="space-y-1.5 text-xs sm:text-sm">
            {module.learningOutcomes.map((outcome) => (
              <li key={outcome} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                <span>{outcome}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="x2-tile rounded-xl p-4 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-purple-600 dark:text-purple-400">
            <BookOpen className="w-4 h-4" /> Topics ({module.topics.length})
          </h3>
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
            {module.topics.map((topic, idx) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => onStartModule(1, idx)}
                className="x2-surface rounded-lg px-2.5 py-1.5 text-[11px] font-semibold hover:border-purple-500/60 transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span className="font-bold text-purple-600 dark:text-purple-400">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="truncate max-w-[180px]">{topic.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 6-Stage Structure */}
      <div className="space-y-2.5 pt-3 border-t" style={{ borderColor: 'var(--tp-border)' }}>
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="uppercase tracking-wider x2-muted">6-Stage Learning Structure</span>
          <span className="text-purple-600 dark:text-purple-400">{rewardConfig.total} PTS Total</span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {activeStages.map((item) => {
            const done = progress.completedStages.includes(item.stage);
            return (
              <button
                key={item.stage}
                type="button"
                onClick={() => onStartModule(item.stage)}
                className={`x2-tile rounded-xl p-3.5 text-left space-y-1.5 hover:border-purple-500/70 transition cursor-pointer ${
                  done ? 'border-purple-500/60' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="x2-badge-purple p-1.5 rounded-lg">{item.icon}</span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                      done ? 'bg-purple-600 text-white' : 'x2-badge-purple'
                    }`}
                  >
                    {done ? `+${item.points} PTS` : `${item.points} PTS`}
                  </span>
                </div>
                <div className="font-bold text-xs sm:text-sm">{item.title}</div>
                <p className="text-[11px] x2-muted leading-snug">{item.subtitle}</p>
              </button>
            );
          })}

          {lockedStages.map((item) => (
            <div
              key={item.stage}
              className="x2-tile rounded-xl p-3.5 text-left space-y-1.5 border-dashed opacity-70"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="x2-tile p-1.5 rounded-lg x2-muted">{item.icon}</span>
                <span className="x2-tile px-2 py-0.5 rounded text-[10px] font-bold x2-muted inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              </div>
              <div className="font-bold text-xs sm:text-sm">{item.title}</div>
              <p className="text-[11px] x2-muted leading-snug">{item.subtitle}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={() => onStartModule(1)}
          className="x2-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <span>{progress.started ? 'Resume Learning Player' : 'Start Learning Player'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
