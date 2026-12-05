export interface CatalogModule {
  id: string;
  title: string;
  activities: Record<string, string>;
}

export const learningCatalog: Record<string, CatalogModule> = {
  'module-1': {
    id: 'module-1',
    title: 'Introduction to Technical Documentation',
    activities: {
      'stage-1-content': 'Content Showcase',
      'stage-2-tools': 'Tools',
      'stage-3-activity': 'Activity',
      'stage-4-quiz': 'Quiz',
    },
  },
};
