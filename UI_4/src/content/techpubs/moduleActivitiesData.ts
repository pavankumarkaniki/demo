export type PracticalActivityType =
  | 'sequence'
  | 'classify'
  | 'match'
  | 'hotspot'
  | 'audit';

export interface SequenceActivityData {
  type: 'sequence';
  title: string;
  instructions: string;
  visualCaption: string;
  items: { id: string; label: string; detail: string }[];
  correctOrder: string[];
  successFeedback: string;
}

export interface ClassifyActivityData {
  type: 'classify';
  title: string;
  instructions: string;
  categories: { id: string; label: string; description: string }[];
  items: {
    id: string;
    label: string;
    hint?: string;
    correctCategoryId: string;
    explanation: string;
  }[];
}

export interface MatchActivityData {
  type: 'match';
  title: string;
  instructions: string;
  pairs: {
    id: string;
    leftLabel: string;
    leftSub?: string;
    rightLabel: string;
    explanation: string;
  }[];
}

export interface HotspotPoint {
  id: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  badge: string;
  question: string;
  options: string[];
  correctOption: string;
  explanation: string;
}

export interface HotspotActivityData {
  type: 'hotspot';
  title: string;
  instructions: string;
  diagramVariant: 'pump-exploded' | 'valve-section' | 'pwp-wall-seal';
  diagramTitle: string;
  hotspots: HotspotPoint[];
}

export interface AuditActivityData {
  type: 'audit';
  title: string;
  instructions: string;
  artifactTitle: string;
  lines: {
    id: string;
    code: string;
    content: string;
    hasError: boolean;
    errorCategory?: string;
    correction: string;
  }[];
}

export type ModulePracticalActivity =
  | SequenceActivityData
  | ClassifyActivityData
  | MatchActivityData
  | HotspotActivityData
  | AuditActivityData;

export interface DownloadableResource {
  id: string;
  title: string;
  format: 'TXT' | 'CSV' | 'MD';
  description: string;
  filename: string;
  content: string;
}

export const MODULE_ACTIVITIES: Record<string, ModulePracticalActivity> = {
  'mod-01': {
    type: 'classify',
    title: 'Classify Technical Publications by Deliverable Category',
    instructions:
      'Drag or assign each engineering document into its correct Technical Documentation category.',
    categories: [
      { id: 'user-service', label: 'User & Service Docs', description: 'For operators and maintenance engineers' },
      { id: 'mfg-eng', label: 'Manufacturing & Engineering', description: 'For production lines and design teams' },
      { id: 'parts-elec', label: 'Spare Parts & Electrical', description: 'For parts ordering and circuit diagnostics' },
    ],
    items: [
      {
        id: 'm1-i1',
        label: 'Operator Quick Start Guide',
        hint: 'End-user startup',
        correctCategoryId: 'user-service',
        explanation: 'Quick Start Guides and Operator Manuals belong to User Documentation.',
      },
      {
        id: 'm1-i2',
        label: 'Illustrated Parts Catalogue (IPC)',
        hint: 'Exploded view + BOM',
        correctCategoryId: 'parts-elec',
        explanation: 'IPCs and SPCs enable accurate spare-part identification and ordering.',
      },
      {
        id: 'm1-i3',
        label: 'Assembly Work Instruction (SOP)',
        hint: 'Production floor',
        correctCategoryId: 'mfg-eng',
        explanation: 'SOPs and Work Instructions guide factory manufacturing teams.',
      },
      {
        id: 'm1-i4',
        label: 'Wiring Diagram Manual (WDM)',
        hint: 'Harnesses & connectors',
        correctCategoryId: 'parts-elec',
        explanation: 'WDMs and harness drawings form Electrical Documentation.',
      },
      {
        id: 'm1-i5',
        label: 'Troubleshooting & Repair Manual',
        hint: 'Service technician',
        correctCategoryId: 'user-service',
        explanation: 'Service and Troubleshooting Manuals support field maintenance technicians.',
      },
      {
        id: 'm1-i6',
        label: 'Bill of Materials (BOM) & CAD Spec',
        hint: 'Product development',
        correctCategoryId: 'mfg-eng',
        explanation: 'BOMs and CAD drawings originate in Engineering Documentation.',
      },
    ],
  },

  'mod-02': {
    type: 'sequence',
    title: 'Sequence the Technical Documentation Lifecycle',
    instructions:
      'Arrange the six core documentation lifecycle stages in the exact chronological order from project kickoff to post-release updates.',
    visualCaption: 'Requirement -> Data -> Creation -> Review -> Approval -> Release & Maintenance',
    items: [
      { id: 'seq-3', label: 'Writing Content & Illustration Creation', detail: 'Draft STE procedures and generate exploded/section CAD views in parallel.' },
      { id: 'seq-1', label: 'Requirement Collection', detail: 'Define target audience, deliverable list, standards, and delivery schedule.' },
      { id: 'seq-5', label: 'Customer Comments & Final Approval', detail: 'Resolve client review feedback and obtain QA/Engineering sign-off.' },
      { id: 'seq-2', label: 'Data Collection (CAD, STEP, BOM, SMEs)', detail: 'Gather verified engineering drawings, 3D assemblies, and test reports.' },
      { id: 'seq-6', label: 'Publishing & Lifecycle Maintenance', detail: 'Release controlled PDF/HTML5/XML and update for future ECOs.' },
      { id: 'seq-4', label: 'Internal Technical & Quality Review', detail: 'Verify technical accuracy, BOM alignment, and safety warnings.' },
    ],
    correctOrder: ['seq-1', 'seq-2', 'seq-3', 'seq-4', 'seq-5', 'seq-6'],
    successFeedback: 'Verified! A disciplined lifecycle prevents rework and keeps CAD, text, and BOMs synchronized.',
  },

  'mod-03': {
    type: 'match',
    title: 'Match International Documentation Standards to Their Domain',
    instructions:
      'Pair each international standard or specification with its primary technical publications application.',
    pairs: [
      {
        id: 'std-1',
        leftLabel: 'ISO 9001:2015',
        leftSub: 'Quality Management',
        rightLabel: 'Document control, revision tracking, review & audit readiness',
        explanation: 'ISO 9001 mandates traceable document control, approvals, and revision history.',
      },
      {
        id: 'std-2',
        leftLabel: 'ISO 20607',
        leftSub: 'Machinery Safety',
        rightLabel: 'Safety-compliant instruction handbooks for industrial machinery',
        explanation: 'ISO 20607 governs safe installation, operation, hazard warnings, and disposal for machinery.',
      },
      {
        id: 'std-3',
        leftLabel: 'IEC/IEEE 82079-1',
        leftSub: 'Instructions for Use',
        rightLabel: 'Cross-industry principles for clear, user-focused product instructions',
        explanation: 'IEC/IEEE 82079-1 sets universal readability, structure, and risk communication principles.',
      },
      {
        id: 'std-4',
        leftLabel: 'ASD S1000D',
        leftSub: 'XML Specification',
        rightLabel: 'Modular XML Data Modules & IETMs for Aerospace, Defence & Rail',
        explanation: 'S1000D uses reusable XML Data Modules in a Common Source Database.',
      },
      {
        id: 'std-5',
        leftLabel: 'ASD-STE100 (STE)',
        leftSub: 'Controlled Language',
        rightLabel: 'Short active sentences, approved vocabulary & one-word-one-meaning',
        explanation: 'Simplified Technical English eliminates ambiguity and lowers translation costs.',
      },
    ],
  },

  'mod-04': {
    type: 'match',
    title: 'Match Engineering Symbols, Units & Components',
    instructions:
      'Match each engineering symbol, unit, or mechanical component to its exact meaning in technical documentation.',
    pairs: [
      {
        id: 'eng-1',
        leftLabel: 'Ø (Diameter Symbol)',
        leftSub: 'Drawing Notation',
        rightLabel: 'Specifies circular hole or shaft diameter (e.g., Ø25 mm)',
        explanation: 'Ø indicates diameter on engineering drawings and specification tables.',
      },
      {
        id: 'eng-2',
        leftLabel: 'Nm (Newton-meter)',
        leftSub: 'SI Unit',
        rightLabel: 'Bolt and fastener tightening torque specification',
        explanation: 'Service manuals specify fastener tightening torque in Nm (or ft-lb).',
      },
      {
        id: 'eng-3',
        leftLabel: 'Ball / Roller Bearing',
        leftSub: 'Mechanical Part',
        rightLabel: 'Reduces friction and supports rotating shafts inside a housing',
        explanation: 'Bearings support radial and axial loads on rotating shafts.',
      },
      {
        id: 'eng-4',
        leftLabel: 'Hydraulic System',
        leftSub: 'Fluid Power',
        rightLabel: 'Transmits high force using pressurized liquid (pumps, cylinders, hoses)',
        explanation: 'Hydraulics use pressurized oil/fluid, unlike compressed-air pneumatic systems.',
      },
      {
        id: 'eng-5',
        leftLabel: 'Bill of Materials (BOM)',
        leftSub: 'Engineering Data',
        rightLabel: 'Structured list of Item #, Part #, Description, and Quantity',
        explanation: 'BOMs link exploded-view callout numbers to exact spare part numbers.',
      },
    ],
  },

  'mod-05': {
    type: 'classify',
    title: 'Classify Safety Alert Levels (ANSI Z535 / ISO)',
    instructions:
      'Assign each real-world hazard statement to the correct standardized safety signal word.',
    categories: [
      { id: 'danger', label: 'DANGER', description: 'Immediate hazard — WILL cause death or serious injury' },
      { id: 'warning', label: 'WARNING', description: 'Potential hazard — COULD cause death or serious injury' },
      { id: 'caution', label: 'CAUTION', description: 'Potential hazard — MAY cause minor or moderate injury' },
      { id: 'notice', label: 'NOTICE', description: 'Equipment/property protection only — no personal injury' },
    ],
    items: [
      {
        id: 'saf-1',
        label: 'Live 480V busbars exposed inside panel; contact will cause fatal electrocution.',
        correctCategoryId: 'danger',
        explanation: 'Immediate fatal electrical hazard requires DANGER.',
      },
      {
        id: 'saf-2',
        label: 'Release hydraulic pressure before disconnecting hose to prevent serious injection injury.',
        correctCategoryId: 'warning',
        explanation: 'Potential severe injury from pressurized fluid requires WARNING.',
      },
      {
        id: 'saf-3',
        label: 'Hot motor housing surface; allow 20 minutes to cool to avoid minor skin burns.',
        correctCategoryId: 'caution',
        explanation: 'Moderate/minor burn risk uses CAUTION.',
      },
      {
        id: 'saf-4',
        label: 'Use only ISO VG 46 synthetic lubricant to prevent premature gearbox seal wear.',
        correctCategoryId: 'notice',
        explanation: 'Preventing equipment damage without personal injury risk uses NOTICE.',
      },
    ],
  },

  'mod-06': {
    type: 'sequence',
    title: 'Sequence the Engineering Change Order (ECO) Documentation Flow',
    instructions:
      'Order the steps required when Engineering replaces an M8 bolt with an M10 bolt in a steering assembly.',
    visualCaption: 'ECR -> Review -> ECO -> CAD/BOM Update -> Manual/SPC Update -> Controlled Release',
    items: [
      { id: 'eco-4', label: 'Update CAD Model & Engineering Drawing', detail: 'Design team revises 3D assembly and drawing to M10.' },
      { id: 'eco-1', label: 'Raise Engineering Change Request (ECR)', detail: 'Propose bolt upgrade with impact and cost analysis.' },
      { id: 'eco-6', label: 'QA Verification & PLM Release (Rev.04)', detail: 'Approve revision history and archive superseded Rev.03.' },
      { id: 'eco-2', label: 'Technical Review & ECO Approval', detail: 'CCB approves the Engineering Change Order for execution.' },
      { id: 'eco-5', label: 'Update BOM, SPC, Exploded View & Torque Specs', detail: 'Documentation team updates illustrations and service steps.' },
      { id: 'eco-3', label: 'Notify Documentation Team via PLM Workflow', detail: 'PLM triggers documentation impact tasks for affected manuals.' },
    ],
    correctOrder: ['eco-1', 'eco-2', 'eco-3', 'eco-4', 'eco-5', 'eco-6'],
    successFeedback: 'Correct! Traceable ECO execution keeps physical hardware, BOMs, and published manuals 100% aligned.',
  },

  'mod-07': {
    type: 'classify',
    title: 'AI Productivity vs. Mandatory Human Engineering Control',
    instructions:
      'Classify each documentation task as either an AI-Assisted Productivity Task or a Mandatory Human Accountability Task.',
    categories: [
      { id: 'ai-assist', label: 'AI-Assisted Draft / Acceleration', description: 'Safe for AI first-pass with human review' },
      { id: 'human-only', label: 'Mandatory Human Accountability', description: 'Cannot be delegated to AI autonomously' },
    ],
    items: [
      {
        id: 'ai-1',
        label: 'Summarize a 2-hour SME engineering review transcript into bullet notes',
        correctCategoryId: 'ai-assist',
        explanation: 'AI excels at summarizing meeting notes for the writer to verify.',
      },
      {
        id: 'ai-2',
        label: 'Sign off safety-critical LOTO warnings and regulatory CE compliance',
        correctCategoryId: 'human-only',
        explanation: 'Human engineers and QA approvers hold legal accountability for safety content.',
      },
      {
        id: 'ai-3',
        label: 'Rewrite passive field notes into an initial active-voice procedure draft',
        correctCategoryId: 'ai-assist',
        explanation: 'AI can draft STE-style steps quickly before SME verification.',
      },
      {
        id: 'ai-4',
        label: 'Verify bolt torque values and part numbers against the PLM BOM',
        correctCategoryId: 'human-only',
        explanation: 'Numerical specs and BOM part numbers must always be verified against primary engineering sources.',
      },
      {
        id: 'ai-5',
        label: 'Generate a first-pass translation memory match for review by a linguist',
        correctCategoryId: 'ai-assist',
        explanation: 'AI translation accelerates localization when paired with human glossary review.',
      },
    ],
  },

  'ti-01': {
    type: 'hotspot',
    title: 'Inspect Exploded Pump Assembly Hotspots',
    instructions:
      'Click each numbered hotspot (01–04) on the exploded centrifugal pump illustration and identify the correct technical illustration element or component.',
    diagramVariant: 'pump-exploded',
    diagramTitle: 'X2-PMP-1000 Exploded Assembly & Line-Art Inspection',
    hotspots: [
      {
        id: 'hs-1',
        x: 20,
        y: 50,
        badge: '01',
        question: 'Hotspot 01 points to the main outer body. Which line weight should define its outer silhouette?',
        options: [
          'Thick solid visible line',
          'Thin dashed hidden line',
          'Chain-dotted center line',
          'Freehand sketch line',
        ],
        correctOption: 'Thick solid visible line',
        explanation: 'Visible outer edges always use thick solid lines for clear figure-ground contrast.',
      },
      {
        id: 'hs-2',
        x: 47,
        y: 50,
        badge: '02',
        question: 'Hotspot 02 highlights the rotating fluid component between the casing and backplate. What is it?',
        options: ['Impeller', 'Hex Nut', 'Terminal Block', 'Air Filter'],
        correctOption: 'Impeller',
        explanation: 'The impeller transfers rotational energy to the fluid inside the volute casing.',
      },
      {
        id: 'hs-3',
        x: 68,
        y: 34,
        badge: '03',
        question: 'Hotspot 03 marks the dashed horizontal line running through the shaft axis. What line type is this?',
        options: ['Center / Explosion Axis Line', 'Section Hatch Line', 'Dimension Extension Line', 'Border Frame'],
        correctOption: 'Center / Explosion Axis Line',
        explanation: 'Axis/explosion trace lines show concentric alignment and assembly order.',
      },
      {
        id: 'hs-4',
        x: 84,
        y: 26,
        badge: '04',
        question: 'Hotspot 04 is a numbered circle connected by a straight angled line. What is this called?',
        options: ['Item Balloon & Leader Line', 'Tolerance Box', 'Section Plane Arrow', 'Weld Symbol'],
        correctOption: 'Item Balloon & Leader Line',
        explanation: 'Balloons and non-crossing leader lines link each illustrated part to the BOM.',
      },
    ],
  },

  'ti-02': {
    type: 'match',
    title: 'Match CAD File Formats to Engineering Handoff Scenarios',
    instructions:
      'Match each CAD or visualization file format to its exact role in Technical Illustration.',
    pairs: [
      {
        id: 'cad-1',
        leftLabel: 'STEP (.stp / .step)',
        leftSub: 'ISO 10303',
        rightLabel: 'Neutral 3D solid & assembly exchange across different CAD systems',
        explanation: 'STEP is the universal neutral 3D solid format for importing into IsoDraw or Composer.',
      },
      {
        id: 'cad-2',
        leftLabel: 'JT (.jt)',
        leftSub: 'ISO 14306',
        rightLabel: 'Lightweight 3D visualization for massive industrial assemblies',
        explanation: 'JT allows fast viewing and sectioning of huge assemblies without heavy tessellation.',
      },
      {
        id: 'cad-3',
        leftLabel: '.sldprt / .sldasm',
        leftSub: 'Native CAD',
        rightLabel: 'Native SOLIDWORKS part and assembly files',
        explanation: 'SOLIDWORKS Composer imports native .sldprt/.sldasm files directly.',
      },
      {
        id: 'cad-4',
        leftLabel: 'IGES (.igs)',
        leftSub: 'Legacy Neutral',
        rightLabel: 'Surface-based geometry exchange for older CAD workflows',
        explanation: 'IGES exchanges surface geometry when solid STEP data is unavailable.',
      },
      {
        id: 'cad-5',
        leftLabel: '.CATPart / .CATProduct',
        leftSub: 'Native CAD',
        rightLabel: 'Native Dassault CATIA aerospace & automotive assemblies',
        explanation: 'CATIA is standard in aerospace and automotive OEMs.',
      },
    ],
  },

  'ti-03': {
    type: 'match',
    title: 'Select the Right Illustration Software for Each Deliverable',
    instructions:
      'Match each technical illustration deliverable to the most suitable industry software.',
    pairs: [
      {
        id: 'sw-1',
        leftLabel: 'Exploded Vector SPC with BOM Balloons',
        rightLabel: 'PTC Arbortext IsoDraw',
        explanation: 'IsoDraw converts 3D STEP/CAD directly into clean vector exploded line art with BOM links.',
      },
      {
        id: 'sw-2',
        leftLabel: 'Associative 3D Figures Linked to Creo/Windchill ECOs',
        rightLabel: 'PTC Creo Illustrate',
        explanation: 'Creo Illustrate stays associatively linked to Windchill/Creo CAD revisions.',
      },
      {
        id: 'sw-3',
        leftLabel: 'ISO/ANSI Safety Labels & Wiring Diagram Refinement',
        rightLabel: 'Adobe Illustrator',
        explanation: 'Adobe Illustrator provides precision 2D vector path, typography, and color control.',
      },
      {
        id: 'sw-4',
        leftLabel: 'Interactive 3D HTML5 S1000D Maintenance Guide',
        rightLabel: 'Cortona3D RapidAuthor',
        explanation: 'Cortona3D combines 3D CAD animations with S1000D/ATA XML procedures.',
      },
      {
        id: 'sw-5',
        leftLabel: 'Retouching Prototype Field Photos for Quick Start Guide',
        rightLabel: 'Adobe Photoshop',
        explanation: 'Photoshop handles raster background removal, contrast, and grayscale calibration.',
      },
    ],
  },

  'ti-04': {
    type: 'hotspot',
    title: 'Inspect Cross-Sectional Valve Illustration & Publishing Quality',
    instructions:
      'Click each hotspot on the sectional valve illustration to verify line weights, hatching, and publishing standards.',
    diagramVariant: 'valve-section',
    diagramTitle: 'Industrial Ball Valve — Sectional View QA Inspection',
    hotspots: [
      {
        id: 'vs-1',
        x: 24,
        y: 35,
        badge: 'A',
        question: 'Hotspot A points to the angled 45° parallel lines on the valve body wall. What do they represent?',
        options: [
          'Solid housing material cut by the section plane',
          'Hollow internal fluid passage',
          'External paint texture',
          'Electrical grounding',
        ],
        correctOption: 'Solid housing material cut by the section plane',
        explanation: 'Section hatching marks solid cut material while internal cavities remain unhatched.',
      },
      {
        id: 'vs-2',
        x: 50,
        y: 52,
        badge: 'B',
        question: 'Hotspot B highlights the spherical internal bore element. Why use a Sectional View here?',
        options: [
          'To show internal ball/seat sealing geometry hidden inside the body',
          'To hide the valve stem',
          'To reduce vector accuracy',
          'To replace the BOM',
        ],
        correctOption: 'To show internal ball/seat sealing geometry hidden inside the body',
        explanation: 'Sectional views reveal internal seals, seats, and bores that isometric exteriors conceal.',
      },
      {
        id: 'vs-3',
        x: 50,
        y: 18,
        badge: 'C',
        question: 'Hotspot C marks the stem axis. Which stroke style is correct for this vertical line?',
        options: ['Long-short dash center line', 'Thick solid border', '45° hatch fill', 'Dotted cloud'],
        correctOption: 'Long-short dash center line',
        explanation: 'Center lines use a thin alternating long-short dash pattern.',
      },
      {
        id: 'vs-4',
        x: 78,
        y: 44,
        badge: 'D',
        question: 'When publishing this figure into an S1000D IETM, which vector format enables clickable BOM hotspots?',
        options: ['SVG or CGM', 'BMP', 'JPEG', 'TXT'],
        correctOption: 'SVG or CGM',
        explanation: 'Intelligent vector SVG/CGM files support interactive callout hotspots linked to the Parts List.',
      },
    ],
  },

  'ti-05': {
    type: 'hotspot',
    title: 'Uponor Ecoflex PWP Wall Seal — Industry Visual QA',
    instructions:
      'Inspect the 4-panel field installation graphic and click each hotspot to verify industry-standard visual communication rules.',
    diagramVariant: 'pwp-wall-seal',
    diagramTitle: 'Uponor Ecoflex PWP — Language-Neutral Installation Graphic',
    hotspots: [
      {
        id: 'pwp-1',
        x: 22,
        y: 42,
        badge: '1',
        question: 'Panel 1 shows pipe entry through the wall seal. What does the 90° icon enforce?',
        options: [
          'Perpendicular (90°) pipe alignment for watertight seal compression',
          '90°C water temperature',
          '90-second curing time',
          '90 mm bolt spacing',
        ],
        correctOption: 'Perpendicular (90°) pipe alignment for watertight seal compression',
        explanation: 'Angled entry compromises the pressure-waterproof seal; the 90° icon prevents misalignment.',
      },
      {
        id: 'pwp-2',
        x: 52,
        y: 42,
        badge: '2',
        question: 'Panel 2 displays ✓ and ✗ symbols side-by-side. Why is this effective in global field manuals?',
        options: [
          'It shows correct vs. incorrect assembly visually without requiring text translation',
          'It replaces torque wrenches',
          'It hides part dimensions',
          'It is only for marketing brochures',
        ],
        correctOption: 'It shows correct vs. incorrect assembly visually without requiring text translation',
        explanation: 'Language-neutral ✓/✗ cues prevent common field errors across all regions.',
      },
      {
        id: 'pwp-3',
        x: 80,
        y: 42,
        badge: '3',
        question: 'Panel 3 specifies Mmax = 5 Nm (M6) and Mmax = 8 Nm (M8). What does "+1xM > 0.5 h" instruct?',
        options: [
          'Re-torque bolts once more after at least 0.5 hours to account for elastomer relaxation',
          'Wait 5 hours before tightening',
          'Use only M12 bolts',
          'Remove bolts after 30 minutes',
        ],
        correctOption: 'Re-torque bolts once more after at least 0.5 hours to account for elastomer relaxation',
        explanation: 'Elastomeric seals settle under initial compression, requiring a follow-up torque pass after 30+ minutes.',
      },
    ],
  },

  'ta-01': {
    type: 'audit',
    title: 'Audit & Fix Technical Writing Violations (STE & Active Voice)',
    instructions:
      'Review each draft instruction line below. Flag every line that violates active voice, one-action-per-step, STE vocabulary, or terminology consistency.',
    artifactTitle: 'Draft Pump Filter Inspection Procedure (Rev 0.1)',
    lines: [
      {
        id: 'ta1-l1',
        code: 'STEP 1',
        content: 'Switch OFF the main power supply and apply Lockout/Tagout.',
        hasError: false,
        correction: 'Compliant: Active imperative voice with clear safety action.',
      },
      {
        id: 'ta1-l2',
        code: 'STEP 2',
        content: 'The front cover should be removed after loosening the bolts and then inspect the filter thing.',
        hasError: true,
        errorCategory: 'Passive Voice + Multi-Action + Vague Term',
        correction: 'Split into 3 active steps: "2. Loosen the four cover bolts. 3. Remove the front cover. 4. Inspect the filter element."',
      },
      {
        id: 'ta1-l3',
        code: 'STEP 3',
        content: 'Prior to commencing reassembly, ascertain that the sealing surface is clean.',
        hasError: true,
        errorCategory: 'Non-STE Complex Phrasing',
        correction: 'STE rewrite: "Before you install the cover, make sure that the sealing surface is clean."',
      },
      {
        id: 'ta1-l4',
        code: 'STEP 4',
        content: 'Tighten the four cover bolts to 8 Nm.',
        hasError: false,
        correction: 'Compliant: Active verb, exact fastener count, and SI torque unit.',
      },
    ],
  },

  'ta-02': {
    type: 'match',
    title: 'Match Authoring & Publishing Tools to Documentation Tasks',
    instructions:
      'Pair each Technical Authoring software tool with its primary production task.',
    pairs: [
      {
        id: 'ta2-1',
        leftLabel: 'Adobe InDesign',
        leftSub: 'Desktop Publishing',
        rightLabel: 'Multi-page manual layout, master pages, TOC, and print-ready PDF',
        explanation: 'InDesign is the industry standard for high-volume print/PDF manual layout.',
      },
      {
        id: 'ta2-2',
        leftLabel: 'Arbortext / Oxygen XML',
        leftSub: 'XML Authoring',
        rightLabel: 'Structured DITA / S1000D topic authoring with schema validation',
        explanation: 'XML editors enforce structural schemas and enable topic-level reuse.',
      },
      {
        id: 'ta2-3',
        leftLabel: 'Paligo / Windchill / Tridion',
        leftSub: 'CCMS / PLM',
        rightLabel: 'Version control, content reuse, approval workflows & single-sourcing',
        explanation: 'CCMS/PLM platforms manage modular revisions and multi-channel publishing.',
      },
      {
        id: 'ta2-4',
        leftLabel: 'SDL Trados Studio / MemoQ',
        leftSub: 'CAT Translation',
        rightLabel: 'Translation Memory reuse and multilingual glossary enforcement',
        explanation: 'CAT tools cut localization cost and preserve exact technical terms across languages.',
      },
      {
        id: 'ta2-5',
        leftLabel: 'Adobe Acrobat Pro',
        leftSub: 'Review & PDF QA',
        rightLabel: 'SME comment review, revision comparison, and secure PDF sign-off',
        explanation: 'Acrobat Pro streamlines engineering review cycles and final PDF verification.',
      },
    ],
  },

  'ta-03': {
    type: 'sequence',
    title: 'Sequence a Complete Centrifugal Pump Maintenance Procedure',
    instructions:
      'Order the procedural blocks into the safest, most logical Service Manual sequence (Prerequisites & LOTO -> Disassembly -> Inspection -> Reassembly -> Test).',
    visualCaption: 'Safety/LOTO -> Drain/Isolate -> Disassemble -> Inspect -> Reassemble & Torque -> Commission',
    items: [
      { id: 'pmp-4', label: 'Inspect the impeller and mechanical seal for wear or cracks.', detail: 'Replace damaged wear parts per BOM.' },
      { id: 'pmp-1', label: 'WARNING: Switch OFF power, apply LOTO, and close suction/discharge valves.', detail: 'Mandatory energy isolation before opening casing.' },
      { id: 'pmp-5', label: 'Install the front cover and tighten the 4 M8 bolts to 8 Nm.', detail: 'Torque evenly in a cross pattern.' },
      { id: 'pmp-2', label: 'Drain residual fluid from the pump casing into an approved container.', detail: 'Prevents spill hazards when opening the cover.' },
      { id: 'pmp-6', label: 'Remove LOTO, restore power, and run a 5-minute leak check.', detail: 'Verify normal operating pressure and zero leaks.' },
      { id: 'pmp-3', label: 'Remove the four M8 front cover bolts and lift off the cover.', detail: 'Reference Exploded View Figure 2, Items 01–04.' },
    ],
    correctOrder: ['pmp-1', 'pmp-2', 'pmp-3', 'pmp-4', 'pmp-5', 'pmp-6'],
    successFeedback: 'Excellent! Safety isolation always precedes draining, disassembly, inspection, torqued reassembly, and leak testing.',
  },

  'ta-04': {
    type: 'audit',
    title: 'Quality & Revision Control Audit on a Pre-Release Manual',
    instructions:
      'Inspect this pre-release Service Manual excerpt. Flag every line containing a QA, unit, BOM-consistency, or revision-control defect.',
    artifactTitle: 'X2-PMP-1000 Service Manual — Pre-Release QA Check',
    lines: [
      {
        id: 'ta4-l1',
        code: 'META-01',
        content: 'Document ID: SM-10025 | Revision: Rev.02 | Release Date: 15-Aug-2026 | Approved By: QA Manager',
        hasError: false,
        correction: 'Compliant: Complete document control metadata.',
      },
      {
        id: 'ta4-l2',
        code: 'PROC-04',
        content: 'Tighten the flange bolts to 15 using a calibrated wrench.',
        hasError: true,
        errorCategory: 'Missing Unit of Measurement',
        correction: 'Specify exact SI/imperial unit: "Tighten the flange bolts to 15 Nm."',
      },
      {
        id: 'ta4-l3',
        code: 'PROC-05',
        content: 'Remove all 6 cover bolts (BOM Item 04 shows Qty: 8).',
        hasError: true,
        errorCategory: 'Text vs. BOM Quantity Mismatch',
        correction: 'Reconcile with CAD/BOM: update text to "Remove all 8 cover bolts (Item 04)."',
      },
      {
        id: 'ta4-l4',
        code: 'PROC-06',
        content: 'Disconnect the 400V power supply. WARNING: High voltage can cause fatal shock.',
        hasError: true,
        errorCategory: 'Warning Placed AFTER Hazardous Step',
        correction: 'Move WARNING block BEFORE the disconnection step.',
      },
      {
        id: 'ta4-l5',
        code: 'SPEC-01',
        content: 'Maximum Operating Pressure: 10 bar (1.0 MPa) at 20°C.',
        hasError: false,
        correction: 'Compliant: Clear engineering specification with units.',
      },
    ],
  },

  'ta-05': {
    type: 'classify',
    title: 'Map Industry Regulatory & Documentation Requirements',
    instructions:
      'Classify each industry-specific authoring requirement into its corresponding sector.',
    categories: [
      { id: 'aero', label: 'Aerospace & Defence', description: 'S1000D, ATA iSpec 2200, CSDB' },
      { id: 'med', label: 'Medical Devices', description: 'IEC 62366, MDR, IFU & Reprocessing' },
      { id: 'energy', label: 'Energy & Hazardous Areas', description: 'ATEX / IECEx, High-Voltage LOTO' },
    ],
    items: [
      {
        id: 'ind-1',
        label: 'Structure maintenance procedures as reusable XML Data Modules in a CSDB',
        correctCategoryId: 'aero',
        explanation: 'S1000D aerospace & defence publications are authored as modular XML Data Modules.',
      },
      {
        id: 'ind-2',
        label: 'Document sterilization, reprocessing cycles, and residual clinical risks in IFUs',
        correctCategoryId: 'med',
        explanation: 'Medical device Instructions for Use (IFUs) require validated reprocessing and risk disclosures.',
      },
      {
        id: 'ind-3',
        label: 'Specify Zone 1 Ex-proof ratings, earthing bonds, and non-sparking tools',
        correctCategoryId: 'energy',
        explanation: 'Oil & Gas and hazardous energy facilities require ATEX/IECEx compliance.',
      },
      {
        id: 'ind-4',
        label: 'Organize aircraft system chapters using ATA Chapter 24 (Electrical) & 29 (Hydraulic)',
        correctCategoryId: 'aero',
        explanation: 'ATA iSpec 2200 standardizes aircraft system chapter numbering.',
      },
      {
        id: 'ind-5',
        label: 'Include arc-flash PPE boundaries and DC inverter capacitor discharge wait times',
        correctCategoryId: 'energy',
        explanation: 'Renewable energy and power systems require strict arc-flash and discharge safety.',
      },
    ],
  },
};

export function getModulePracticalActivity(moduleId: string): ModulePracticalActivity {
  return MODULE_ACTIVITIES[moduleId] ?? MODULE_ACTIVITIES['mod-01'];
}

export function getModuleDownloadables(moduleId: string, moduleCode: string, moduleTitle: string): DownloadableResource[] {
  return [
    {
      id: `${moduleId}-study-guide`,
      title: `${moduleCode} Quick Reference & Study Summary`,
      format: 'MD',
      description: 'Structured summary of key terms, standards, and workflow checkpoints for offline review.',
      filename: `${moduleCode}_Study_Summary.md`,
      content: `# ${moduleCode} — ${moduleTitle}\n\n## Key Documentation Principles\n- Verify all technical data against approved CAD models, engineering drawings, and BOMs.\n- Maintain consistent terminology and units across text, tables, and callouts.\n- Place standardized safety alerts (DANGER, WARNING, CAUTION, NOTICE) BEFORE hazardous steps.\n- Track every revision through controlled review and approval.\n\nGenerated from X2-iDoc Technical Publications Workspace.\n`,
    },
    {
      id: `${moduleId}-bom-sample`,
      title: 'X2-PMP-1000 Sample Bill of Materials (BOM)',
      format: 'CSV',
      description: 'Sample engineering BOM linking item callout numbers to part numbers, materials, and quantities.',
      filename: `${moduleCode}_Sample_BOM.csv`,
      content: `Item,Part Number,Description,Material,Quantity,Torque Spec\n01,X2-PMP-101,Volute Pump Casing,Cast Iron EN-GJL-250,1,-\n02,X2-PMP-102,Closed Centrifugal Impeller,Stainless Steel 316L,1,-\n03,X2-PMP-103,O-Ring Housing Seal,EPDM Elastomer,1,-\n04,X2-PMP-104,Hex Flange Bolt M8x25,A4-80 Stainless,4,8 Nm\n05,X2-PMP-105,Drive Shaft & Keyway,42CrMo4 Alloy Steel,1,-\n`,
    },
    {
      id: `${moduleId}-qa-checklist`,
      title: `${moduleCode} Pre-Publication QA Checklist`,
      format: 'TXT',
      description: 'Printable verification checklist for technical accuracy, illustration clarity, and revision control.',
      filename: `${moduleCode}_QA_Checklist.txt`,
      content: `X2-iDoc PRE-PUBLICATION QA CHECKLIST (${moduleCode}: ${moduleTitle})\n====================================================================\n[ ] 1. Document number, revision level, and release date verified.\n[ ] 2. All component names match the approved terminology glossary.\n[ ] 3. BOM quantities and part numbers match exploded-view callout balloons 1:1.\n[ ] 4. All torque, pressure, voltage, and dimensional values include SI units.\n[ ] 5. Safety alerts (DANGER/WARNING/CAUTION/NOTICE) appear BEFORE hazardous steps.\n[ ] 6. Line weights, leader lines, and centerlines follow illustration standards.\n[ ] 7. SME technical review and QA sign-off recorded.\n`,
    },
  ];
}
