import type { LearningModuleSpec, LearningPathId, LearningTopic } from '../../types/techPubs';
import { FOUNDATION_MODULES } from './foundationModules';
import { ILLUSTRATOR_MODULES } from './illustratorModules';
import { AUTHOR_MODULES } from './authorModules';

export * from './toolsCatalog';
export * from './industryCatalog';
export * from './pwpReferenceLab';
export { FOUNDATION_MODULES } from './foundationModules';
export { ILLUSTRATOR_MODULES } from './illustratorModules';
export { AUTHOR_MODULES } from './authorModules';

export const ALL_TECH_PUBS_MODULES: LearningModuleSpec[] = [
  ...FOUNDATION_MODULES,
  ...ILLUSTRATOR_MODULES,
  ...AUTHOR_MODULES,
];

export function getModulesForPath(pathId: LearningPathId): {
  foundation: LearningModuleSpec[];
  specialization: LearningModuleSpec[];
  all: LearningModuleSpec[];
} {
  const specialization = pathId === 'illustrator' ? ILLUSTRATOR_MODULES : AUTHOR_MODULES;
  return {
    foundation: FOUNDATION_MODULES,
    specialization,
    all: [...FOUNDATION_MODULES, ...specialization],
  };
}

export function getModuleById(moduleId: string): LearningModuleSpec | undefined {
  return ALL_TECH_PUBS_MODULES.find((m) => m.id === moduleId);
}

export function getTopicById(
  moduleId: string,
  topicId: string
): { module: LearningModuleSpec; topic: LearningTopic; topicIndex: number } | undefined {
  const module = getModuleById(moduleId);
  if (!module) return undefined;
  const topicIndex = module.topics.findIndex((t) => t.id === topicId);
  if (topicIndex === -1) return undefined;
  return { module, topic: module.topics[topicIndex], topicIndex };
}

export function getModuleCompletionStats(
  module: LearningModuleSpec,
  completedStagesByTopic: Record<string, number[]>
): { completedTopics: number; totalTopics: number; percent: number } {
  const activeTopics = module.topics.filter((t) => t.status !== 'in-progress');
  const totalTopics = module.topics.length;
  const completedTopics = activeTopics.filter(
    (t) => (completedStagesByTopic[t.id]?.length ?? 0) >= 4
  ).length;
  const denominator = Math.max(activeTopics.length, 1);
  return {
    completedTopics,
    totalTopics,
    percent: Math.round((completedTopics / denominator) * 100),
  };
}
