import { saveActivityProgress } from './learningService';

/**
 * 6 total stages in the Learning Player:
 * 1: Learn, 2: Tools Used, 3: Activity, 4: Quiz (4 active stages)
 * 5: AR Approach, 6: Revision / Review (2 locked upcoming stages)
 */
export type ModuleStageNumber = 1 | 2 | 3 | 4 | 5 | 6;
export type ActiveModuleStageNumber = 1 | 2 | 3 | 4;

export interface ModuleRewardConfig {
  stage1: number; // Learn
  stage2: number; // Tools Used
  stage3: number; // Activity
  stage4: number; // Quiz
  total: number;
}

export interface ModuleProgressRecord {
  moduleId: string;
  started: boolean;
  completedStages: ActiveModuleStageNumber[];
  completedStagesByTopic: Record<string, ActiveModuleStageNumber[]>;
  exploredTopicIds: string[];
  exploredToolIds: string[];
  activityCompleted: boolean;
  activityAttempts: number;
  quizBestScore: number | null; // out of 10
  quizPassed: boolean;
  earnedPointsByStage: Partial<Record<ActiveModuleStageNumber, number>>;
  updatedAt: string;
}

export const POINTS_LEDGER_KEY = 'x2idoc-learning-points-v1';
export const MODULES_PROGRESS_KEY = 'x2idoc-modules-progress-v1';
export const POINTS_UPDATED_EVENT = 'x2idoc-points-updated';
export const MODULES_PROGRESS_UPDATED_EVENT = 'x2idoc-modules-progress-updated';

const DEFAULT_STAGE_REWARDS: Omit<ModuleRewardConfig, 'total'> = {
  stage1: 50,
  stage2: 50,
  stage3: 100,
  stage4: 200,
};

export const MODULE_REWARD_OVERRIDES: Record<string, Partial<Omit<ModuleRewardConfig, 'total'>>> = {};

export function getModuleRewardConfig(moduleId: string): ModuleRewardConfig {
  const override = MODULE_REWARD_OVERRIDES[moduleId] ?? {};
  const stage1 = override.stage1 ?? DEFAULT_STAGE_REWARDS.stage1;
  const stage2 = override.stage2 ?? DEFAULT_STAGE_REWARDS.stage2;
  const stage3 = override.stage3 ?? DEFAULT_STAGE_REWARDS.stage3;
  const stage4 = override.stage4 ?? DEFAULT_STAGE_REWARDS.stage4;
  return {
    stage1,
    stage2,
    stage3,
    stage4,
    total: stage1 + stage2 + stage3 + stage4,
  };
}

export function getStageRewardPoints(moduleId: string, stage: ActiveModuleStageNumber): number {
  const config = getModuleRewardConfig(moduleId);
  switch (stage) {
    case 1:
      return config.stage1;
    case 2:
      return config.stage2;
    case 3:
      return config.stage3;
    case 4:
      return config.stage4;
  }
}

function createEmptyModuleProgress(moduleId: string): ModuleProgressRecord {
  return {
    moduleId,
    started: false,
    completedStages: [],
    completedStagesByTopic: {},
    exploredTopicIds: [],
    exploredToolIds: [],
    activityCompleted: false,
    activityAttempts: 0,
    quizBestScore: null,
    quizPassed: false,
    earnedPointsByStage: {},
    updatedAt: new Date().toISOString(),
  };
}

export function readAllModulesProgress(): Record<string, ModuleProgressRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(MODULES_PROGRESS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, ModuleProgressRecord>;
  } catch {
    return {};
  }
}

function writeAllModulesProgress(store: Record<string, ModuleProgressRecord>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MODULES_PROGRESS_KEY, JSON.stringify(store));
    window.dispatchEvent(new CustomEvent(MODULES_PROGRESS_UPDATED_EVENT));
  } catch {
    // Ignore restricted storage errors
  }
}

function normalizeRecord(moduleId: string, raw: Record<string, unknown>): ModuleProgressRecord {
  const empty = createEmptyModuleProgress(moduleId);

  const rawPhases = Array.isArray(raw.completedPhases) ? (raw.completedPhases as number[]) : [];
  const rawStages = Array.isArray(raw.completedStages) ? (raw.completedStages as number[]) : [];

  const activeStages = Array.from(
    new Set(
      [...rawPhases, ...rawStages]
        .map((n) => (n === 5 && raw.quizPassed ? 4 : n))
        .filter((n): n is ActiveModuleStageNumber => n >= 1 && n <= 4)
    )
  ).sort((a, b) => a - b) as ActiveModuleStageNumber[];

  const legacyEarned =
    raw.earnedPointsByPhase && typeof raw.earnedPointsByPhase === 'object' && !Array.isArray(raw.earnedPointsByPhase)
      ? (raw.earnedPointsByPhase as Record<string, number>)
      : {};

  const currentEarned =
    raw.earnedPointsByStage && typeof raw.earnedPointsByStage === 'object' && !Array.isArray(raw.earnedPointsByStage)
      ? (raw.earnedPointsByStage as Record<string, number>)
      : {};

  const mergedEarned: Partial<Record<ActiveModuleStageNumber, number>> = {};
  for (const source of [legacyEarned, currentEarned]) {
    for (const [k, val] of Object.entries(source)) {
      const num = Number(k);
      if (num >= 1 && num <= 4 && typeof val === 'number' && Number.isFinite(val)) {
        const st = num as ActiveModuleStageNumber;
        mergedEarned[st] = Math.max(mergedEarned[st] ?? 0, val);
      }
    }
  }

  return {
    ...empty,
    ...(raw as Partial<ModuleProgressRecord>),
    moduleId,
    completedStages: activeStages,
    completedStagesByTopic:
      raw.completedStagesByTopic && typeof raw.completedStagesByTopic === 'object' && !Array.isArray(raw.completedStagesByTopic)
        ? (raw.completedStagesByTopic as Record<string, ActiveModuleStageNumber[]>)
        : {},
    exploredTopicIds: Array.isArray(raw.exploredTopicIds) ? (raw.exploredTopicIds as string[]) : [],
    exploredToolIds: Array.isArray(raw.exploredToolIds) ? (raw.exploredToolIds as string[]) : [],
    earnedPointsByStage: mergedEarned,
  };
}

export function getModuleProgressRecord(moduleId: string): ModuleProgressRecord {
  const all = readAllModulesProgress();
  const existing = all[moduleId];
  if (!existing) return createEmptyModuleProgress(moduleId);
  return normalizeRecord(moduleId, existing as unknown as Record<string, unknown>);
}

export function readPointsLedger(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(POINTS_LEDGER_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter(
        ([, val]) => typeof val === 'number' && Number.isFinite(val)
      )
    ) as Record<string, number>;
  } catch {
    return {};
  }
}

export function getTotalHeaderPoints(): number {
  const ledger = readPointsLedger();
  return Object.values(ledger).reduce((sum, v) => sum + v, 0);
}

function syncModuleLedgerPoints(moduleId: string, earnedForModule: number): number {
  if (typeof window === 'undefined') return earnedForModule;
  const ledger = readPointsLedger();
  const previous = ledger[moduleId] ?? 0;
  ledger[moduleId] = Math.max(previous, earnedForModule);
  try {
    window.localStorage.setItem(POINTS_LEDGER_KEY, JSON.stringify(ledger));
    const total = Object.values(ledger).reduce((sum, v) => sum + v, 0);
    window.dispatchEvent(new CustomEvent(POINTS_UPDATED_EVENT, { detail: { total } }));
    return total;
  } catch {
    return Object.values(ledger).reduce((sum, v) => sum + v, 0);
  }
}

export function getEarnedModulePoints(record: ModuleProgressRecord): number {
  const byStage = Object.values(record.earnedPointsByStage).reduce<number>(
    (sum, v) => sum + (typeof v === 'number' && Number.isFinite(v) ? v : 0),
    0
  );
  const ledgerPoints = readPointsLedger()[record.moduleId] ?? 0;
  return Math.max(byStage, ledgerPoints);
}

export function getModuleProgressPercent(record: ModuleProgressRecord): number {
  const uniqueStages = new Set(record.completedStages).size;
  return Math.round((Math.min(uniqueStages, 4) / 4) * 100);
}

export function markModuleStarted(moduleId: string): ModuleProgressRecord {
  const all = readAllModulesProgress();
  const current = getModuleProgressRecord(moduleId);
  if (current.started) return current;
  const next: ModuleProgressRecord = {
    ...current,
    started: true,
    updatedAt: new Date().toISOString(),
  };
  all[moduleId] = next;
  writeAllModulesProgress(all);
  return next;
}

export function markTopicExplored(moduleId: string, topicId: string): ModuleProgressRecord {
  const all = readAllModulesProgress();
  const current = getModuleProgressRecord(moduleId);
  if (current.exploredTopicIds.includes(topicId) && current.started) {
    return current;
  }
  const next: ModuleProgressRecord = {
    ...current,
    started: true,
    exploredTopicIds: current.exploredTopicIds.includes(topicId)
      ? current.exploredTopicIds
      : [...current.exploredTopicIds, topicId],
    updatedAt: new Date().toISOString(),
  };
  all[moduleId] = next;
  writeAllModulesProgress(all);
  return next;
}

export function markToolExplored(moduleId: string, toolId: string): ModuleProgressRecord {
  const all = readAllModulesProgress();
  const current = getModuleProgressRecord(moduleId);
  if (current.exploredToolIds.includes(toolId) && current.started) {
    return current;
  }
  const next: ModuleProgressRecord = {
    ...current,
    started: true,
    exploredToolIds: current.exploredToolIds.includes(toolId)
      ? current.exploredToolIds
      : [...current.exploredToolIds, toolId],
    updatedAt: new Date().toISOString(),
  };
  all[moduleId] = next;
  writeAllModulesProgress(all);
  return next;
}

export function incrementActivityAttempt(moduleId: string): ModuleProgressRecord {
  const all = readAllModulesProgress();
  const current = getModuleProgressRecord(moduleId);
  const next: ModuleProgressRecord = {
    ...current,
    started: true,
    activityAttempts: current.activityAttempts + 1,
    updatedAt: new Date().toISOString(),
  };
  all[moduleId] = next;
  writeAllModulesProgress(all);
  return next;
}

export interface CompleteStageResult {
  record: ModuleProgressRecord;
  pointsAwarded: number;
  alreadyRewarded: boolean;
  newHeaderTotal: number;
}

export function completeModuleStage(
  moduleId: string,
  stage: ActiveModuleStageNumber,
  options?: { topicId?: string; quizScore?: number; quizPassed?: boolean }
): CompleteStageResult {
  const all = readAllModulesProgress();
  const current = getModuleProgressRecord(moduleId);

  const alreadyCompleted = current.completedStages.includes(stage);
  const alreadyRewarded =
    typeof current.earnedPointsByStage[stage] === 'number' &&
    (current.earnedPointsByStage[stage] ?? 0) > 0;

  const shouldAward =
    !alreadyRewarded && (stage !== 4 || options?.quizPassed === true);

  const rewardAmount = shouldAward ? getStageRewardPoints(moduleId, stage) : 0;

  const nextCompletedStages: ActiveModuleStageNumber[] = alreadyCompleted
    ? current.completedStages
    : ([...current.completedStages, stage].sort((a, b) => a - b) as ActiveModuleStageNumber[]);

  const nextByTopic = { ...current.completedStagesByTopic };
  if (options?.topicId) {
    const prevTopicStages = nextByTopic[options.topicId] ?? [];
    if (!prevTopicStages.includes(stage)) {
      nextByTopic[options.topicId] = [...prevTopicStages, stage].sort(
        (a, b) => a - b
      ) as ActiveModuleStageNumber[];
    }
  }

  const nextEarnedByStage: Partial<Record<ActiveModuleStageNumber, number>> = {
    ...current.earnedPointsByStage,
    ...(shouldAward ? { [stage]: rewardAmount } : {}),
  };

  const nextQuizBestScore =
    typeof options?.quizScore === 'number'
      ? Math.max(current.quizBestScore ?? 0, options.quizScore)
      : current.quizBestScore;

  const next: ModuleProgressRecord = {
    ...current,
    started: true,
    completedStages: nextCompletedStages,
    completedStagesByTopic: nextByTopic,
    activityCompleted: stage === 3 ? true : current.activityCompleted,
    quizBestScore: nextQuizBestScore,
    quizPassed: stage === 4 && options?.quizPassed ? true : current.quizPassed,
    earnedPointsByStage: nextEarnedByStage,
    updatedAt: new Date().toISOString(),
  };

  all[moduleId] = next;
  writeAllModulesProgress(all);

  const moduleEarnedTotal = Object.values(nextEarnedByStage).reduce<number>(
    (sum, v) => sum + (typeof v === 'number' ? v : 0),
    0
  );
  const newHeaderTotal = syncModuleLedgerPoints(moduleId, moduleEarnedTotal);

  const stageSlugMap: Record<ActiveModuleStageNumber, string> = {
    1: 'stage-1-learn',
    2: 'stage-2-tools',
    3: 'stage-3-activity',
    4: 'stage-4-quiz',
  };
  void saveActivityProgress(moduleId, stageSlugMap[stage], {
    isCompleted: stage !== 4 || options?.quizPassed === true,
    response: {
      stage,
      topicId: options?.topicId ?? null,
    },
    score: typeof options?.quizScore === 'number' ? options.quizScore * 10 : null,
  })
    .then(() => {
      window.dispatchEvent(new Event('learning-progress-updated'));
    })
    .catch(() => undefined);

  return {
    record: next,
    pointsAwarded: rewardAmount,
    alreadyRewarded: !shouldAward,
    newHeaderTotal,
  };
}
