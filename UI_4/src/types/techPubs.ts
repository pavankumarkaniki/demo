export type LearningPathId = 'illustrator' | 'author';

export type ModuleCategory = 'foundation' | 'illustrator' | 'author';

export type ModuleStatus = 'available' | 'in-progress';

export type StageNumber = 1 | 2 | 3 | 4;

export type TechnicalDiagramKind =
  | 'techpubs-pipeline'
  | 'doc-lifecycle'
  | 'illustration-views'
  | 'balloons-linetypes'
  | 'safety-hierarchy'
  | 'ste-comparison'
  | 'plm-change-flow'
  | 'cad-formats'
  | 'bom-structure'
  | 'manual-anatomy'
  | 'ai-human-loop'
  | 'uponor-blueprint';

export interface TechnicalDiagramSpec {
  id: string;
  kind: TechnicalDiagramKind;
  title: string;
  caption: string;
  intendedVisualNote: string;
  highlightKey?: string;
}

export interface ToolReference {
  id: string;
  name: string;
  category:
    | 'Technical Illustration'
    | '3D CAD & Viewing'
    | 'Vector & Raster'
    | 'Authoring & DTP'
    | 'XML & Structured Authoring'
    | 'CCMS & PLM'
    | 'Translation & Localization'
    | 'Review & Publishing'
    | 'AI Productivity';
  roleRelevance: 'shared' | 'illustrator' | 'author';
  purpose: string;
  inputs: string;
  outputs: string;
  workflowRole: string;
  industryUseCases: string[];
}

export interface ConceptBlock {
  term: string;
  detail: string;
}

export interface ComparisonTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface TopicStage1Content {
  definition: string;
  explanation: string[];
  keyConcepts: ConceptBlock[];
  terminology: ConceptBlock[];
  diagrams: TechnicalDiagramSpec[];
  comparisonTable?: ComparisonTable;
  realWorldExample: {
    title: string;
    context: string;
    points: string[];
  };
  keyTakeaways: string[];
  expandableDeepDive?: {
    title: string;
    sections: {
      heading: string;
      bullets: string[];
    }[];
  };
}

export interface TopicStage2Tools {
  overview: string;
  toolIds: string[];
  engineeringReferences: string[];
  inputOutputExample: {
    input: string;
    process: string;
    output: string;
  };
  workflowSteps: string[];
  useCases: {
    industry: string;
    application: string;
  }[];
}

/* =========================================================
   STAGE 3 — ROLE & TOPIC-SPECIFIC APPLIED ACTIVITY TYPES
========================================================= */

export interface SequenceActivitySpec {
  mode: 'sequence';
  title: string;
  instructions: string;
  items: {
    id: string;
    label: string;
    detail: string;
  }[];
  correctOrder: string[];
  successFeedback: string;
}

export interface ClassifyActivitySpec {
  mode: 'classify';
  title: string;
  instructions: string;
  categories: {
    id: string;
    label: string;
    description: string;
  }[];
  items: {
    id: string;
    label: string;
    hint?: string;
    correctCategoryId: string;
    explanation: string;
  }[];
}

export interface IdentifyActivitySpec {
  mode: 'identify';
  title: string;
  instructions: string;
  visualContext: 'exploded-seal' | 'valve-section' | 'cad-assembly' | 'manual-page' | 'wiring-panel';
  targets: {
    id: string;
    calloutNumber: string;
    prompt: string;
    options: string[];
    correctOption: string;
    explanation: string;
  }[];
}

export interface AuditActivitySpec {
  mode: 'audit';
  title: string;
  instructions: string;
  artifactTitle: string;
  artifactLines: {
    id: string;
    label: string;
    content: string;
    hasIssue: boolean;
    issueType?: string;
    fixSuggestion: string;
  }[];
}

export interface RewriteActivitySpec {
  mode: 'rewrite';
  title: string;
  instructions: string;
  prompts: {
    id: string;
    contextLabel: string;
    flawedText: string;
    flawReason: string;
    options: {
      id: string;
      text: string;
      isCorrect: boolean;
      feedback: string;
    }[];
  }[];
}

export type TopicActivitySpec =
  | SequenceActivitySpec
  | ClassifyActivitySpec
  | IdentifyActivitySpec
  | AuditActivitySpec
  | RewriteActivitySpec;

/* =========================================================
   STAGE 4 — TOPIC-SPECIFIC KNOWLEDGE CHECK
========================================================= */

export interface QuizQuestionItem {
  id: string;
  question: string;
  scenario?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TopicStage4Quiz {
  title: string;
  passingPercent: number;
  questions: QuizQuestionItem[];
}

/* =========================================================
   TOPIC & MODULE DEFINITIONS
========================================================= */

export interface LearningTopic {
  id: string;
  code: string;
  title: string;
  shortIntro: string;
  learningObjective: string;
  status?: ModuleStatus;
  stage1: TopicStage1Content;
  stage2: TopicStage2Tools;
  stage3: TopicActivitySpec;
  stage4: TopicStage4Quiz;
}

export type ModuleVisualKind =
  | 'foundation-intro'
  | 'workflow'
  | 'standards'
  | 'engineering'
  | 'safety'
  | 'plm'
  | 'ai'
  | 'ti-fundamentals'
  | 'ti-cad'
  | 'ti-tools'
  | 'ti-advanced'
  | 'ti-industry'
  | 'ta-writing'
  | 'ta-tools'
  | 'ta-manuals'
  | 'ta-quality'
  | 'ta-industry';

export interface LearningModuleSpec {
  id: string;
  code: string;
  title: string;
  category: ModuleCategory;
  pathScope: 'shared' | LearningPathId;
  shortDescription: string;
  learningOutcomes: string[];
  estimatedMinutes?: number;
  status: ModuleStatus;
  visualKind: ModuleVisualKind;
  topics: LearningTopic[];
}

export interface IndustryPublicationMapping {
  id: string;
  sector: string;
  status: ModuleStatus;
  manuals: {
    code: string;
    name: string;
    focus: string;
  }[];
  note: string;
}

export interface TechPubsProgressState {
  selectedPath: LearningPathId | null;
  /** Map of topicId -> array of completed stage numbers (1..4) */
  completedStagesByTopic: Record<string, StageNumber[]>;
  /** Best quiz score percentage per topicId */
  quizScoresByTopic: Record<string, number>;
  points: number;
}
