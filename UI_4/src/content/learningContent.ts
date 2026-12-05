export type ActivityKind = 'discover' | 'inspect' | 'match' | 'explore' | 'reflect' | 'challenge';

export interface LearningActivity {
  id: string;
  stageNumber: number;
  kind: ActivityKind;
  eyebrow: string;
  title: string;
  subtitle: string;
  purpose: string;
  actionLabel: string;
  estimatedMinutes: number;
  completionPoints: number;
}

export interface LockedModuleStage {
  stageNumber: 5 | 6;
  eyebrow: string;
  title: string;
  subtitle: string;
  modalTitle: string;
  description: string;
}

export interface LearningModule {
  id: string;
  slug: string;
  code: string;
  badgeLabel: string;
  workspaceBadge: string;
  title: string;
  promise: string;
  audience: string;
  estimatedMinutes: number;
  status: 'available' | 'coming-soon';
  activities: LearningActivity[];
  lockedStages: LockedModuleStage[];
}

export interface UpcomingModuleSummary {
  code: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

/* =========================================================
   MODULE 1 INTERACTIVE CONTENT TYPES
========================================================= */

export interface PipelineNodeInfo {
  title: string;
  desc: string;
}

export interface LearningObjective {
  badge: string;
  title: string;
  whatIsIt: string;
  targetSubtopic: '1-detail' | 2 | 3 | 4 | 5;
}

export interface IndustryItem {
  name: string;
  icon: string;
  examples: string;
  docs: string;
}

export interface DocTypeItem {
  id: string;
  label: string;
  audience: string;
  summary: string;
  examples: string[];
}

export type ToolCategory = 'cad-isodraw' | 'vector-raster' | 'html5-ste';

export interface ToolItem {
  id: string;
  name: string;
  category: ToolCategory;
  categoryLabel: string;
  badge: string;
  primaryUsers: string;
  desc: string;
  inputs: string[];
  outputs: string[];
  icon: 'pen-tool' | 'box' | 'layers' | 'play-circle' | 'vector' | 'image' | 'file-cog' | 'code';
}

export interface QuickToolCheck {
  question: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
}

export interface WorkbenchStation {
  station: string;
  role: string;
  icon: string;
  brief: string;
  required: string[];
  choices: string[];
}

export interface AuditHotspot {
  pin: string;
  part: string;
  issue: string;
  options: string[];
  correct: string;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface HarvesterObservationStep {
  stepNumber: string;
  calloutLabel: string;
  title: string;
  description: string;
}

export type InstructionBlockId = 'power' | 'lever' | 'start';

export interface InstructionBlock {
  id: InstructionBlockId;
  title: string;
  subtitle: string;
  icon: 'zap' | 'wrench' | 'play';
}

export interface EvolveQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string; isCorrect: boolean; feedback: string }[];
}

export interface ModuleOneContent {
  pipelineNodes: Record<string, PipelineNodeInfo>;
  learningObjectives: LearningObjective[];
  industries: IndustryItem[];
  docTypes: DocTypeItem[];
  tools: ToolItem[];
  toolReadinessCheck: QuickToolCheck;
  workbenchStations: WorkbenchStation[];
  auditHotspots: AuditHotspot[];
  quizQuestions: QuizQuestion[];
  harvesterGhostSteps: HarvesterObservationStep[];
  instructionBlocks: InstructionBlock[];
  evolveQuestions: EvolveQuestion[];
}

/* =========================================================
   UNIFIED MODULE CATALOG (EXTENSIBLE FOR FUTURE MODULES)
========================================================= */

export const learningModules: LearningModule[] = [
  {
    id: 'module-1',
    slug: 'introduction-to-technical-publication',
    code: 'MOD-01',
    badgeLabel: 'MOD-01 • FOUNDATION MODULE',
    workspaceBadge: '40 MIN • INTERACTIVE WORKSPACE',
    title: 'Introduction to Technical Documentation',
    promise:
      'Learn how engineering data becomes clear, safe, and structured information across global industries—through interactive content, related tools, hands-on activities, and a timed knowledge quiz.',
    audience: 'Mechanical, Aerospace and AME students',
    estimatedMinutes: 40,
    status: 'available',
    activities: [
      {
        id: 'stage-1-content',
        stageNumber: 1,
        kind: 'discover',
        eyebrow: 'Stage 01',
        title: 'Content Showcase',
        subtitle: 'Core topics & cases',
        purpose:
          'Explore the 5 core topics, engineering-to-user pipeline, tractor safety case study, 10 industries, 7 document types, and career pathways.',
        actionLabel: 'Open Content Showcase',
        estimatedMinutes: 10,
        completionPoints: 100,
      },
      {
        id: 'stage-2-tools',
        stageNumber: 2,
        kind: 'explore',
        eyebrow: 'Stage 02',
        title: 'Tools',
        subtitle: 'Content-related stack',
        purpose:
          'Inspect the 8 CAD, technical illustration, vector/raster, and HTML5/STE authoring tools and complete the readiness check.',
        actionLabel: 'Explore Tools',
        estimatedMinutes: 10,
        completionPoints: 100,
      },
      {
        id: 'stage-3-activity',
        stageNumber: 3,
        kind: 'inspect',
        eyebrow: 'Stage 03',
        title: 'Activity',
        subtitle: 'Interactive workbench',
        purpose:
          'Complete the Mechanical Harvester startup simulation, lifecycle deliverable routing, and tractor schematic callout mapping.',
        actionLabel: 'Open Workbench',
        estimatedMinutes: 15,
        completionPoints: 100,
      },
      {
        id: 'stage-4-quiz',
        stageNumber: 4,
        kind: 'challenge',
        eyebrow: 'Stage 04',
        title: 'Quiz',
        subtitle: '3-min timed test',
        purpose:
          'Test your mastery across 12 Module 1 questions in a timed, auto-advancing assessment with instant explanations.',
        actionLabel: 'Take Quiz',
        estimatedMinutes: 5,
        completionPoints: 300,
      },
    ],
    lockedStages: [
      {
        stageNumber: 5,
        eyebrow: 'Stage 05',
        title: 'AR Approach',
        subtitle: 'Locked • Upcoming',
        modalTitle: 'Stage 05 — AR Approach',
        description:
          'Augmented Reality interactive service overlays for field inspection and maintenance guidance are currently locked and scheduled for an upcoming release.',
      },
      {
        stageNumber: 6,
        eyebrow: 'Stage 06',
        title: 'Revision',
        subtitle: 'Locked • Upcoming',
        modalTitle: 'Stage 06 — Revision',
        description:
          'Guided key-concept recall, terminology flashcards, and adaptive revision checkpoints are currently locked until the revision module unlocks.',
      },
    ],
  },
];

export const upcomingModules: UpcomingModuleSummary[] = [
  {
    code: 'MOD-02',
    title: 'Documentation Workflow',
    description: 'Follow technical information from requirements to publishing.',
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Documentation workflow and project planning',
  },
  {
    code: 'MOD-03',
    title: 'Industry Standards',
    description: 'Discover the standards behind safe, consistent publications.',
    image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Engineering industry and technical standards',
  },
  {
    code: 'MOD-04',
    title: 'Technical Writing Fundamentals',
    description: 'Turn complex engineering information into clear instructions.',
    image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Technical writing and documentation',
  },
];

/* =========================================================
   MODULE 1 ORIGINAL CONTENT DATA
========================================================= */

export const PIPELINE_NODES: Record<string, PipelineNodeInfo> = {
  cad: {
    title: '3D CAD & STEP Files',
    desc: 'Engineers design assemblies in SolidWorks, Creo, CATIA, or Siemens NX. Technical illustrators extract clean views and exploded assemblies from these models.',
  },
  bom: {
    title: 'Engineering BOM & Specs',
    desc: 'Bills of Materials, tolerances, and engineering drawings define part numbers, quantities, and technical specifications required for accurate manuals and spare parts lists.',
  },
  engine: {
    title: 'Tech Doc Engineer',
    desc: 'Structures complex engineering information into clear, accurate, and user-focused documentation tailored to operators, technicians, and manufacturing teams.',
  },
  user: {
    title: 'Safe Operation & Setup',
    desc: 'Operator manuals, installation guides, and safety instructions help users start, operate, and use equipment safely without guesswork.',
  },
  service: {
    title: 'Maintenance & Spare Parts',
    desc: 'Service manuals, troubleshooting guides, exploded views, and Illustrated Parts Catalogues (IPCs) support rapid repairs and replacement part ordering.',
  },
};

export const LEARNING_OBJECTIVES: LearningObjective[] = [
  {
    badge: 'TOPIC 01',
    title: 'What is Technical Documentation?',
    whatIsIt:
      'Creating clear, accurate, and structured information explaining how products or systems are installed, operated, maintained, repaired, or manufactured.',
    targetSubtopic: '1-detail',
  },
  {
    badge: 'TOPIC 02',
    title: 'Why is Technical Documentation Important?',
    whatIsIt:
      'Ensures safety, lowers repair and support costs, meets legal standards, and avoids the 4 critical risks of operating a tractor without a manual.',
    targetSubtopic: 2,
  },
  {
    badge: 'TOPIC 03',
    title: 'Where is Technical Documentation Used?',
    whatIsIt:
      'Used across 10 engineering industries: Automotive, Aerospace, Heavy Engineering, Agriculture, Medical, Oil & Gas, Marine, Renewable Energy, Construction, and Electronics.',
    targetSubtopic: 3,
  },
  {
    badge: 'TOPIC 04',
    title: 'Types of Technical Documentation',
    whatIsIt:
      'Covers 7 categories: User, Service, Manufacturing, Engineering, Spare Parts (IPC/SPC), Electrical (WDM), and Compliance documentation.',
    targetSubtopic: 4,
  },
  {
    badge: 'TOPIC 05',
    title: 'Benefits of Choosing Technical Documentation as a Career',
    whatIsIt:
      'High-growth career tracks for Technical Illustrators and Technical Writers with global demand, modern CAD/HTML5/AR/AI tools, and leadership progression.',
    targetSubtopic: 5,
  },
];

export const INDUSTRIES_DATA: IndustryItem[] = [
  {
    name: 'Automotive',
    icon: 'car',
    examples: 'Cars, Trucks, EVs',
    docs: "Owner's Manual, Service Manual, Wiring Diagram Manual (WDM), Spare Parts Catalogue (SPC)",
  },
  {
    name: 'Aerospace',
    icon: 'plane',
    examples: 'Aircraft Manuals, Avionics',
    docs: 'Flight & Maintenance Manuals, Illustrated Parts Catalogues (IPC), Safety Procedures',
  },
  {
    name: 'Heavy Engineering',
    icon: 'hard-hat',
    examples: 'Excavators, Cranes',
    docs: 'Operator Manual, Hydraulic/Mechanical Service Guides, Exploded Parts Lists',
  },
  {
    name: 'Agriculture',
    icon: 'tractor',
    examples: 'Tractors, Harvesters',
    docs: "Operator's Manual, Maintenance Intervals, Warning Decals, Spare Parts Catalogue",
  },
  {
    name: 'Medical',
    icon: 'heart-pulse',
    examples: 'MRI, CT Scanner Manuals',
    docs: 'Installation & Calibration Guides, User Operation Manuals, Regulatory Compliance',
  },
  {
    name: 'Oil & Gas',
    icon: 'flame',
    examples: 'Pumps, Valves, Pressure Rigs',
    docs: 'Safety & Hazard Manuals, Maintenance & Inspection Procedures, Valve Specs',
  },
  {
    name: 'Marine',
    icon: 'ship',
    examples: 'Ships, Naval Equipment',
    docs: 'Shipboard System Manuals, Routine Maintenance Schedules, Parts Catalogues',
  },
  {
    name: 'Renewable Energy',
    icon: 'wind',
    examples: 'Wind Turbines, Solar Plants',
    docs: 'Site Installation Manuals, Turbine Maintenance Guides, Electrical Schematics',
  },
  {
    name: 'Construction',
    icon: 'building-2',
    examples: 'Building & Site Equipment',
    docs: 'Safe Setup Guides, Operating Instructions, Preventive Maintenance Checklists',
  },
  {
    name: 'Electronics',
    icon: 'cpu',
    examples: 'Consumer & Industrial Devices',
    docs: 'Quick Start Guides, User Manuals, Safety & Compliance Declarations',
  },
];

export const DOC_TYPES_DATA: DocTypeItem[] = [
  {
    id: 'user',
    label: '1. User Documentation',
    audience: 'End Users & Operators',
    summary:
      'Helps everyday users safely set up, start, operate, and care for a product without needing deep design engineering background.',
    examples: ['User Manual', 'Operator Manual', 'Quick Start Guide', 'Installation Manual'],
  },
  {
    id: 'service',
    label: '2. Service Documentation',
    audience: 'Service & Maintenance Engineers',
    summary:
      'Provides detailed diagnostic, inspection, repair, and overhaul procedures to restore equipment performance safely and efficiently.',
    examples: ['Service Manual', 'Maintenance Manual', 'Repair Manual', 'Troubleshooting Guide'],
  },
  {
    id: 'mfg',
    label: '3. Manufacturing Documentation',
    audience: 'Production & Assembly Teams',
    summary:
      'Standardizes factory floor build sequences, assembly steps, and quality checks for repeatable manufacturing.',
    examples: [
      'Assembly Instructions',
      'Work Instructions',
      'Manufacturing Process Sheets',
      'Standard Operating Procedures (SOP)',
    ],
  },
  {
    id: 'eng',
    label: '4. Engineering Documentation',
    audience: 'Design & Systems Engineers',
    summary:
      'Captures technical design definitions, dimensions, materials, and structural bills of materials during product development.',
    examples: ['CAD Drawings', 'Engineering Specifications', 'Design Calculations', 'Bill of Materials (BOM)'],
  },
  {
    id: 'parts',
    label: '5. Spare Parts Documentation',
    audience: 'Parts Specialists & Technicians',
    summary:
      'Identifies replaceable components with exploded views and item numbers so exact spare parts can be ordered accurately.',
    examples: [
      'Illustrated Parts Catalogue (IPC)',
      'Spare Parts Catalogue (SPC)',
      'Exploded View Drawings',
      'Parts Lists',
    ],
  },
  {
    id: 'electrical',
    label: '6. Electrical Documentation',
    audience: 'Electrical & Controls Technicians',
    summary:
      'Maps circuits, wire harnesses, connectors, and control paths for installation, testing, and fault tracing.',
    examples: ['Wiring Diagrams (WDM)', 'Circuit Diagrams', 'Connector Views', 'Harness Drawings'],
  },
  {
    id: 'compliance',
    label: '7. Compliance Documentation',
    audience: 'Safety, Quality & Regulatory Auditors',
    summary:
      'Documents hazard mitigation, safety instructions, and conformance with regional or international standards.',
    examples: ['Risk Assessment', 'Safety Instructions', 'CE Documentation', 'ISO Documentation'],
  },
];

export const TOOLS_DATA: ToolItem[] = [
  {
    id: 'arbortext-isodraw',
    name: 'Arbortext IsoDraw',
    category: 'cad-isodraw',
    categoryLabel: '3D CAD & IsoDraw',
    badge: 'Technical Illustration',
    primaryUsers: 'Technical Illustrators',
    desc: 'Creates technical illustrations, exploded views, callouts, and balloon-numbered parts graphics from CAD models.',
    inputs: ['3D CAD Models', 'Neutral STEP Files', 'Engineering BOM'],
    outputs: ['Exploded Views', 'Callout Diagrams', 'Balloon-Numbered Parts Graphics'],
    icon: 'pen-tool',
  },
  {
    id: 'solidworks-composer',
    name: 'SolidWorks Composer',
    category: 'cad-isodraw',
    categoryLabel: '3D CAD & IsoDraw',
    badge: '3D & Exploded Views',
    primaryUsers: 'Technical Illustrators & Content Creators',
    desc: 'Generates exploded assemblies, 2D views, animations, and interactive content directly from 3D CAD models.',
    inputs: ['3D CAD Assemblies', 'SolidWorks & STEP Geometry'],
    outputs: ['Exploded Assemblies', '2D Technical Views', 'Animations & Interactive Content'],
    icon: 'box',
  },
  {
    id: 'creo-illustrate',
    name: 'Creo Illustrate',
    category: 'cad-isodraw',
    categoryLabel: '3D CAD & IsoDraw',
    badge: '3D Service Graphics',
    primaryUsers: 'Service Illustrators & Maintenance Teams',
    desc: 'Produces engineering service illustrations, exploded views, and step-by-step visual procedures.',
    inputs: ['Creo & 3D CAD Models', 'Service & Assembly Specs'],
    outputs: ['Engineering Service Illustrations', 'Exploded Views', 'Step-by-Step Visual Procedures'],
    icon: 'layers',
  },
  {
    id: 'cortona3d-rapidauthor',
    name: 'Cortona3D RapidAuthor',
    category: 'cad-isodraw',
    categoryLabel: '3D CAD & IsoDraw',
    badge: 'Interactive Publications',
    primaryUsers: 'Technical Illustrators & Technical Writers',
    desc: 'Supports interactive technical manuals and visual maintenance procedures for complex equipment.',
    inputs: ['3D CAD / STEP Assemblies', 'Maintenance & Parts Lists'],
    outputs: ['Interactive Technical Manuals', 'Visual Maintenance Procedures'],
    icon: 'play-circle',
  },
  {
    id: 'adobe-illustrator',
    name: 'Adobe Illustrator',
    category: 'vector-raster',
    categoryLabel: 'Vector & Raster',
    badge: 'Vector Graphics',
    primaryUsers: 'Technical Illustrators',
    desc: 'Refines vector diagrams, line art, safety labels, and clean editorial graphics for technical publications.',
    inputs: ['2D Vector Line Art', 'CAD Exports & Hazard Symbols'],
    outputs: ['Refined Vector Diagrams', 'Safety Labels', 'Clean Editorial Graphics'],
    icon: 'vector',
  },
  {
    id: 'adobe-photoshop',
    name: 'Adobe Photoshop',
    category: 'vector-raster',
    categoryLabel: 'Vector & Raster',
    badge: 'Raster & Retouching',
    primaryUsers: 'Technical Illustrators & Documentation Teams',
    desc: 'Prepares, cleans, and balances photographic assets and visual overlays used alongside technical guides.',
    inputs: ['Equipment Photographs', 'Raster Assets & Scans'],
    outputs: ['Cleaned Photographic Assets', 'Balanced Visual Overlays'],
    icon: 'image',
  },
  {
    id: 'cad-step-exchange',
    name: '3D CAD & STEP Exchange',
    category: 'cad-isodraw',
    categoryLabel: '3D CAD & IsoDraw',
    badge: 'Engineering Source',
    primaryUsers: 'Design Engineers & Technical Illustrators',
    desc: 'Neutral STEP files and CAD models from SolidWorks, Creo, CATIA, and Siemens NX supply accurate product geometry.',
    inputs: ['SolidWorks, Creo, CATIA & Siemens NX Models'],
    outputs: ['Neutral STEP Files', 'Accurate Product Geometry'],
    icon: 'file-cog',
  },
  {
    id: 'html5-ste-authoring',
    name: 'HTML5 & STE Authoring',
    category: 'html5-ste',
    categoryLabel: 'HTML5 & STE',
    badge: 'Digital & Controlled Text',
    primaryUsers: 'Technical Writers & Content Strategists',
    desc: 'Delivers structured web/interactive manuals using clear, concise language and emerging AR/AI-assisted workflows.',
    inputs: ['Engineering Specifications', 'Verified Operating Procedures'],
    outputs: ['Interactive HTML5 Manuals', 'STE Instructions', 'AR & AI-Assisted Workflows'],
    icon: 'code',
  },
];

export const TOOL_READINESS_CHECK: QuickToolCheck = {
  question:
    'Which tools convert 3D CAD and neutral STEP geometry into exploded views, callouts, and balloon-numbered parts graphics for technical publications?',
  options: [
    {
      id: 'opt-a',
      label: 'Arbortext IsoDraw & SolidWorks Composer',
      isCorrect: true,
      feedback:
        'Correct! Technical illustration tools like Arbortext IsoDraw and SolidWorks Composer convert 3D CAD and STEP models into exploded views, callouts, and balloon-numbered parts graphics.',
    },
    {
      id: 'opt-b',
      label: 'Adobe Photoshop only',
      isCorrect: false,
      feedback:
        'Not quite. Adobe Photoshop prepares and cleans photographic raster assets and visual overlays rather than generating exploded CAD parts graphics.',
    },
    {
      id: 'opt-c',
      label: 'HTML5 & STE Authoring without CAD inputs',
      isCorrect: false,
      feedback:
        'Not quite. HTML5 & STE Authoring structures clear, concise digital manual text, while illustration tools like Arbortext IsoDraw and SolidWorks Composer process 3D CAD geometry.',
    },
  ],
};

export const WORKBENCH_STATIONS: WorkbenchStation[] = [
  {
    station: 'PHASE 01',
    role: 'R&D & Design',
    icon: 'compass',
    brief: 'Engineers finalize product geometry, part lists, and design calculations during development.',
    required: ['CAD Drawings', 'Bill of Materials (BOM)', 'Engineering Specifications'],
    choices: [
      'CAD Drawings',
      'Bill of Materials (BOM)',
      'Engineering Specifications',
      'Quick Start Guide',
      'Spare Parts Catalogue (SPC)',
      'Connector Views',
    ],
  },
  {
    station: 'PHASE 02',
    role: 'Factory Assembly',
    icon: 'factory',
    brief: 'Production teams need repeatable step-by-step build sequences and standardized shop-floor procedures.',
    required: ['Assembly Instructions', 'Work Instructions', 'Standard Operating Procedures (SOP)'],
    choices: [
      'Assembly Instructions',
      'Work Instructions',
      'Standard Operating Procedures (SOP)',
      "Owner's Manual",
      'Troubleshooting Guide',
      'CE Documentation',
    ],
  },
  {
    station: 'PHASE 03',
    role: 'End-User Setup',
    icon: 'user-check',
    brief: 'Customers receiving a new machine need clear setup, safe startup, and everyday operating instructions.',
    required: ['Installation Manual', 'Operator Manual', 'Quick Start Guide'],
    choices: [
      'Installation Manual',
      'Operator Manual',
      'Quick Start Guide',
      'Design Calculations',
      'Harness Drawings',
      'ISO Documentation',
    ],
  },
  {
    station: 'PHASE 04',
    role: 'Field Service & Parts',
    icon: 'wrench',
    brief: 'Technicians diagnosing faults, servicing assemblies, and ordering replacements require structured maintenance & parts data.',
    required: ['Service Manual', 'Troubleshooting Guide', 'Illustrated Parts Catalogue (IPC)'],
    choices: [
      'Service Manual',
      'Troubleshooting Guide',
      'Illustrated Parts Catalogue (IPC)',
      'Manufacturing Process Sheets',
      'Risk Assessment',
      'CAD Drawings',
    ],
  },
  {
    station: 'PHASE 05',
    role: 'Safety & Compliance',
    icon: 'shield-check',
    brief: 'Product release requires hazard communication, safety instructions, and standards compliance documentation.',
    required: ['Risk Assessment', 'Safety Instructions', 'CE Documentation'],
    choices: [
      'Risk Assessment',
      'Safety Instructions',
      'CE Documentation',
      'Exploded View Drawings',
      'Operator Manual',
      'Work Instructions',
    ],
  },
];

export const AUDIT_HOTSPOTS: AuditHotspot[] = [
  {
    pin: 'H1',
    part: 'Operator Cab & Controls',
    issue: 'A new buyer does not know how to start the tractor safely or interpret control indicators.',
    options: ['Operator Manual & Safety Guide', 'Exploded Spare Parts List (SPC)', 'CAD Tolerance Sheet'],
    correct: 'Operator Manual & Safety Guide',
  },
  {
    pin: 'H2',
    part: 'Engine & Hood Assembly',
    issue: 'Periodic fluid checks and fault diagnostics are unclear without scheduled service steps.',
    options: ['Quick Start Flyer', 'Maintenance & Troubleshooting Guide', 'CE Declaration Only'],
    correct: 'Maintenance & Troubleshooting Guide',
  },
  {
    pin: 'H3',
    part: 'Chassis & Warning Labels',
    issue: 'Hazard symbols near moving and hot components are misunderstood, raising injury risk.',
    options: ['Safety Instructions & Hazard Labels', 'Bill of Materials (BOM)', 'Assembly Process Sheet'],
    correct: 'Safety Instructions & Hazard Labels',
  },
  {
    pin: 'H4',
    part: 'Wheel & Hub Subassembly',
    issue: 'A worn bearing or hub part must be ordered accurately without guessing part numbers.',
    options: ['Design Calculation Report', 'Illustrated Parts Catalogue (IPC)', 'Operator Greeting Card'],
    correct: 'Illustrated Parts Catalogue (IPC)',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: 'What is the primary goal of Technical Documentation?',
    options: [
      'To replace engineering CAD models with marketing brochures',
      'To convert complex engineering information into clear, structured information for users',
      'To document internal company payroll and HR policies',
      'To eliminate the need for trained service technicians',
    ],
    correct: 1,
    explanation:
      'Technical documentation converts complex engineering information into clear, accurate, and structured guidance so users can safely install, operate, maintain, repair, or manufacture products.',
  },
  {
    q: 'Which lifecycle tasks does Technical Documentation explain how to perform?',
    options: [
      'Only product marketing and sales pricing',
      'Install, operate, maintain, repair, or manufacture a product/system',
      'Only software coding and database backups',
      'Only legal contract negotiation',
    ],
    correct: 1,
    explanation:
      'Technical documentation explains how a product, system, or equipment is installed, operated, maintained, repaired, or manufactured.',
  },
  {
    q: "In the tractor example without an operator's manual, which risk occurs?",
    options: [
      'Automatic calibration of all hydraulic valves',
      'Guaranteed zero maintenance cost for 10 years',
      'Unclear starting steps, unknown maintenance intervals, misunderstood warnings, and unidentified spare parts',
      'Automatic translation into every global language',
    ],
    correct: 2,
    explanation:
      'Without a manual, users face unsafe startup, unknown maintenance intervals, misunderstood warning symbols, and difficulty identifying spare parts.',
  },
  {
    q: 'Which of the following is a key benefit of good technical documentation?',
    options: [
      'Increases avoidable service and repair costs',
      'Reduces customer support requests and ensures safe product usage',
      'Removes the need for safety warnings',
      'Hides product maintenance intervals',
    ],
    correct: 1,
    explanation:
      'Good technical documentation ensures safe usage, reduces service/repair costs, supports manufacturing, aids troubleshooting, and lowers support calls.',
  },
  {
    q: 'Which set of industries is explicitly covered under where technical documentation is used?',
    options: [
      'Automotive, Aerospace, Heavy Engineering, Agriculture, Medical, Oil & Gas, Marine, Renewable Energy, Construction & Electronics',
      'Fashion retail, cinema, and restaurant menus only',
      'Real estate brokerage and banking only',
      'Sports leagues and music streaming only',
    ],
    correct: 0,
    explanation:
      'Module 1 highlights all 10 engineering sectors: Automotive, Aerospace, Heavy Engineering, Agriculture, Medical, Oil & Gas, Marine, Renewable Energy, Construction, and Electronics.',
  },
  {
    q: 'Which document type is designed to help identify and order replacement components using exploded views and part numbers?',
    options: [
      'Spare Parts Documentation (such as IPC / SPC)',
      'Engineering Design Calculation',
      'Customer Warranty Terms',
      'Marketing Brochures',
    ],
    correct: 0,
    explanation:
      'Spare Parts Documentation—including Illustrated Parts Catalogues (IPC), Spare Parts Catalogues (SPC), and Exploded View Drawings—supports part identification and ordering.',
  },
  {
    q: 'Which category covers Assembly Instructions, Work Instructions, and Standard Operating Procedures (SOP)?',
    options: [
      'User Documentation',
      'Manufacturing Documentation',
      'Electrical Documentation',
      'Spare Parts Documentation',
    ],
    correct: 1,
    explanation:
      'Manufacturing Documentation supports production teams with assembly instructions, work instructions, manufacturing process sheets, and SOPs.',
  },
  {
    q: 'Wiring Diagrams (WDM), Circuit Diagrams, Connector Views, and Harness Drawings belong to which type?',
    options: [
      'Electrical Documentation',
      'Compliance Documentation',
      'User Documentation',
      'Marketing Documentation',
    ],
    correct: 0,
    explanation:
      'Electrical Documentation covers wiring diagrams (WDM), circuit diagrams, connector views, and harness drawings.',
  },
  {
    q: 'What do Technical Illustrators commonly work with to create clear visual instructions?',
    options: [
      '3D CAD models, STEP files, SolidWorks, Creo, CATIA, Siemens NX, and illustration tools',
      'Spreadsheet accounting ledgers only',
      'Audio podcast scripts only',
      'Social media ad copy only',
    ],
    correct: 0,
    explanation:
      'Technical illustrators work with 3D CAD models, STEP files, CAD suites, and illustration tools to build clear assemblies, exploded views, and callouts.',
  },
  {
    q: 'Which emerging digital capabilities are part of modern technical documentation career growth?',
    options: [
      'Interactive manuals, HTML5 documentation, digital spare parts catalogues, AR, and AI-assisted documentation',
      'Eliminating all technical review and safety checks',
      'Relying exclusively on handwritten notes',
      'Ignoring customer and regulatory requirements',
    ],
    correct: 0,
    explanation:
      'Modern technical documentation includes interactive manuals, HTML5 guides, digital parts catalogues, AR, and AI-assisted workflows.',
  },
  {
    q: 'Which documentation category covers Risk Assessment, Safety Instructions, CE Documentation, and ISO Documentation?',
    options: [
      'Compliance Documentation',
      'Electrical Documentation',
      'Manufacturing Documentation',
      'Spare Parts Documentation',
    ],
    correct: 0,
    explanation:
      'Compliance Documentation documents hazard mitigation, safety instructions, and conformance with regional or international standards such as CE and ISO.',
  },
  {
    q: 'Which tools convert 3D CAD and neutral STEP geometry into exploded views, callouts, and balloon-numbered parts graphics?',
    options: [
      'Audio editing and payroll spreadsheet software',
      'Arbortext IsoDraw and SolidWorks Composer',
      'HTML5 & STE Authoring without CAD inputs',
      'Social media campaign scheduling tools',
    ],
    correct: 1,
    explanation:
      'Arbortext IsoDraw and SolidWorks Composer convert 3D CAD models and neutral STEP files into exploded views, callouts, and balloon-numbered parts graphics.',
  },
];

export const HARVESTER_GHOST_STEPS: HarvesterObservationStep[] = [
  {
    stepNumber: '01',
    calloutLabel: '1. INSERT BATTERY',
    title: 'Insert a battery',
    description: 'The engineer seats a square power cell into the side chassis bay. Power conduits illuminate.',
  },
  {
    stepNumber: '02',
    calloutLabel: '2. PRIME LEVER',
    title: 'Prime the lever',
    description: 'With power humming, the engineer pulls down the hydraulic priming lever to pressurize the reel.',
  },
  {
    stepNumber: '03',
    calloutLabel: '3. PRESS START',
    title: 'Press Start',
    description: 'Finally, the ignition switch engages. The harvester turns operational green and sweeps the crop row.',
  },
];

export const INSTRUCTION_BLOCKS: InstructionBlock[] = [
  {
    id: 'lever',
    title: 'Prime Lever',
    subtitle: 'Pull Lever',
    icon: 'wrench',
  },
  {
    id: 'start',
    title: 'Press Start',
    subtitle: 'Press Start',
    icon: 'play',
  },
  {
    id: 'power',
    title: 'Connect Power',
    subtitle: 'Insert Battery',
    icon: 'zap',
  },
];

export const EVOLVE_QUESTIONS: EvolveQuestion[] = [
  {
    id: 'warning',
    prompt: '1. Add a Safety Callout before Step 1 (Connect Power):',
    options: [
      {
        id: 'w1',
        label: 'WARNING: Keep hands clear of the rotating reel and verify the battery bay is dry before inserting power.',
        isCorrect: true,
        feedback: 'Accurate hazard callout! Technical docs always place safety warnings before the hazardous step.',
      },
      {
        id: 'w2',
        label: 'NOTE: Try to be careful around the machine when you have free time.',
        isCorrect: false,
        feedback: 'Too vague—safety warnings must identify the specific hazard and preventive action.',
      },
    ],
  },
  {
    id: 'ste',
    prompt: '2. Standardize Step 2 using Simplified Technical English (STE):',
    options: [
      {
        id: 's1',
        label: 'You should probably yank the lever down until you feel it maybe pressurize.',
        isCorrect: false,
        feedback: 'Avoid conversational filler ("probably", "maybe") in technical instructions.',
      },
      {
        id: 's2',
        label: 'Pull down the hydraulic priming lever to pressurize the reel.',
        isCorrect: true,
        feedback: 'Clear imperative verb ("Pull down") with exact component name and purpose.',
      },
    ],
  },
  {
    id: 'deliverable',
    prompt: '3. Route this finalized startup procedure to the right Deliverable Category:',
    options: [
      {
        id: 'd1',
        label: 'User Documentation — Operator Manual',
        isCorrect: true,
        feedback: 'Correct! Safe startup and daily operation belong in the Operator Manual.',
      },
      {
        id: 'd2',
        label: 'Engineering Documentation — Design Calculations',
        isCorrect: false,
        feedback: 'Design calculations are for R&D engineers, not machine operators.',
      },
    ],
  },
];

export const MODULE_CONTENT_REGISTRY: Record<string, ModuleOneContent> = {
  'module-1': {
    pipelineNodes: PIPELINE_NODES,
    learningObjectives: LEARNING_OBJECTIVES,
    industries: INDUSTRIES_DATA,
    docTypes: DOC_TYPES_DATA,
    tools: TOOLS_DATA,
    toolReadinessCheck: TOOL_READINESS_CHECK,
    workbenchStations: WORKBENCH_STATIONS,
    auditHotspots: AUDIT_HOTSPOTS,
    quizQuestions: QUIZ_QUESTIONS,
    harvesterGhostSteps: HARVESTER_GHOST_STEPS,
    instructionBlocks: INSTRUCTION_BLOCKS,
    evolveQuestions: EVOLVE_QUESTIONS,
  },
};

export function getLearningModule(slug: string) {
  return learningModules.find((module) => module.slug === slug);
}

export function getLearningModuleById(id: string) {
  return learningModules.find((module) => module.id === id);
}

export function getModuleContent(moduleId: string): ModuleOneContent | undefined {
  return MODULE_CONTENT_REGISTRY[moduleId];
}
