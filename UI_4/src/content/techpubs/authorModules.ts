import type {
  LearningModuleSpec,
  LearningTopic,
  ModuleStatus,
  TechnicalDiagramKind,
  TopicActivitySpec,
} from '../../types/techPubs';
import { PWP_AUTHOR_AUDIT_ACTIVITY, PWP_AUTHOR_SEQUENCE_ACTIVITY } from './pwpReferenceLab';

interface TaTopicSeed {
  id: string;
  code: string;
  title: string;
  shortIntro: string;
  objective: string;
  definition: string;
  explanation: string[];
  diagramKind: TechnicalDiagramKind;
  toolIds: string[];
  status?: ModuleStatus;
  stage3: TopicActivitySpec;
  quizQ: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

function makeTaTopic(t: TaTopicSeed): LearningTopic {
  return {
    id: t.id,
    code: t.code,
    title: t.title,
    shortIntro: t.shortIntro,
    learningObjective: t.objective,
    status: t.status ?? 'available',
    stage1: {
      definition: t.definition,
      explanation: t.explanation,
      keyConcepts: [
        { term: 'User-First Clarity', detail: 'Every sentence must state one clear action using verified terminology and active voice.' },
        { term: 'Structured Authoring & Traceability', detail: 'Consistent headings, tables, pre-step safety alerts, and revision metadata govern every deliverable.' },
      ],
      terminology: [
        { term: 'Active Imperative Voice', detail: '"Tighten the bolts to 8 Nm" instead of "The bolts should be tightened."' },
        { term: 'Terminology Glossary', detail: 'Approved component names shared across text, BOMs, and illustration callouts.' },
      ],
      diagrams: [
        {
          id: `${t.id}-diag`,
          kind: t.diagramKind,
          title: `${t.title} — Authoring Structure Reference`,
          caption: `Structured technical communication model for ${t.title}.`,
          intendedVisualNote: `Clean structured documentation diagram demonstrating ${t.title}.`,
        },
      ],
      realWorldExample: {
        title: `Industrial Pump Procedure & Manual Refactor`,
        context: 'Converting vague engineering paragraphs into field-ready numbered instructions.',
        points: [
          'Poor: "Remove the front part carefully and check everything before putting it back."',
          'Better: "1. Switch OFF the power supply. 2. Remove the four front cover bolts. 3. Inspect the impeller for damage..."',
          'Include exact torque values, PPE warnings BEFORE action steps, and approved component names.',
        ],
      },
      keyTakeaways: [
        t.shortIntro,
        'Pair active voice and STE vocabulary with accurate engineering tables and pre-step warnings.',
      ],
    },
    stage2: {
      overview: `Authoring, DTP, XML, CCMS, and translation tools relevant to ${t.title.toLowerCase()}.`,
      toolIds: t.toolIds,
      engineeringReferences: ['Engineering Drawings & BOM', 'Approved Terminology Glossary', 'Company Style Guide & STE Rules'],
      inputOutputExample: {
        input: 'Engineering Specs + CAD Viewer Notes + SME Interview',
        process: `Structure headings -> Draft active STE steps -> Insert safety & torque tables -> Editorial QC`,
        output: 'Controlled Manual / XML Data Module / Print & HTML5 PDF',
      },
      workflowSteps: [
        'Verify audience knowledge level and required manual deliverables.',
        `Draft structured procedures and tables applying ${t.title} standards.`,
        'Execute SME technical review, editorial check, and revision control.',
      ],
      useCases: [
        { industry: 'Machinery & Energy', application: `Applying ${t.title.toLowerCase()} across Installation and O&M manuals` },
      ],
    },
    stage3: t.stage3,
    stage4: {
      title: `${t.code} Knowledge Check — ${t.title}`,
      passingPercent: 70,
      questions: [
        {
          id: `q-${t.id}`,
          question: t.quizQ.question,
          options: t.quizQ.options,
          correctIndex: t.quizQ.correctIndex,
          explanation: t.quizQ.explanation,
        },
      ],
    },
  };
}

const STE_REWRITE_ACTIVITY: TopicActivitySpec = {
  mode: 'rewrite',
  title: 'Rewrite Unclear Technical Instructions into STE & Active Voice',
  instructions: 'Select the instruction rewrite that follows active imperative voice, one-action-per-step, and approved terminology.',
  prompts: [
    {
      id: 'rw-1',
      contextLabel: 'Pump Inspection Procedure',
      flawedText: 'The front cover should be removed after loosening the bolts and then inspect the filter and put the thing back carefully.',
      flawReason: 'Combines multiple actions into one passive sentence and uses vague terminology ("thing").',
      options: [
        {
          id: 'rw1-a',
          text: '1. Loosen the bolts. 2. Remove the cover. 3. Inspect the filter. 4. Install the cover. 5. Tighten the bolts.',
          isCorrect: true,
          feedback: 'Exact match! Active imperative verbs, one action per numbered step, and proper terms ("Install", "Inspect").',
        },
        {
          id: 'rw1-b',
          text: 'Before inspecting the thing inside, the cover bolts ought to be undone by the technician.',
          isCorrect: false,
          feedback: 'Still uses passive voice ("ought to be undone") and unapproved noun ("thing").',
        },
      ],
    },
    {
      id: 'rw-2',
      contextLabel: 'Pre-Operation Readiness (STE)',
      flawedText: 'Prior to initiating operation, it is absolutely necessary for the operator to endeavour to ascertain machine readiness.',
      flawReason: 'Wordy non-STE vocabulary ("endeavour to ascertain", "initiating operation").',
      options: [
        {
          id: 'rw2-a',
          text: 'Check that the machine is ready before use.',
          isCorrect: true,
          feedback: 'Clean Simplified Technical English: direct, concise, and immediately translatable.',
        },
        {
          id: 'rw2-b',
          text: 'It is advisable to verify operational readiness status prior to commencement.',
          isCorrect: false,
          feedback: 'Retains heavy nominalizations instead of clear action verbs.',
        },
      ],
    },
  ],
};

const TERMINOLOGY_CLASSIFY_ACTIVITY: TopicActivitySpec = {
  mode: 'classify',
  title: 'Approved Technical Terminology vs. Informal Language',
  instructions: 'Classify each phrase into Approved Technical Terminology or Informal / Non-Compliant Wording.',
  categories: [
    { id: 'approved', label: 'Approved Technical Term', description: 'Precise engineering & STE-compliant vocabulary' },
    { id: 'informal', label: 'Avoid / Replace in Manuals', description: 'Vague or informal words prohibited by style guides' },
  ],
  items: [
    { id: 'tm1', label: 'Component / Assembly / Fastener', correctCategoryId: 'approved', explanation: 'Standard engineering terms aligned with BOM descriptions.' },
    { id: 'tm2', label: '"Thing" / "Stuff" / "Fix the broken bit"', correctCategoryId: 'informal', explanation: 'Replace with exact nouns ("Component", "Material") and action verbs ("Install", "Repair").' },
    { id: 'tm3', label: 'Inspect / Verify / Tighten to 8 Nm', correctCategoryId: 'approved', explanation: 'Clear, measurable imperative verbs with units.' },
    { id: 'tm4', label: '"Do a quick check whenever convenient"', correctCategoryId: 'informal', explanation: 'Vague verb ("Do") and non-measurable interval.' },
  ],
};

const MANUAL_SEQUENCE_ACTIVITY: TopicActivitySpec = {
  mode: 'sequence',
  title: 'Structure a Standard Technical Manual Hierarchy',
  instructions: 'Arrange the standard manual sections from front-matter control through troubleshooting and reference appendices.',
  items: [
    { id: 'ms1', label: 'Cover Page, Revision History & Table of Contents', detail: 'Document identification & navigation' },
    { id: 'ms2', label: 'Safety Information & Product Description', detail: 'Hazards, PPE, LOTO & system overview' },
    { id: 'ms3', label: 'Installation, Operating & Maintenance Procedures', detail: 'Step-by-step lifecycle instructions' },
    { id: 'ms4', label: 'Troubleshooting, Spare Parts List, Technical Specs & Glossary', detail: 'Diagnostics & reference data' },
  ],
  correctOrder: ['ms1', 'ms2', 'ms3', 'ms4'],
  successFeedback: 'Manual architecture verified! Safety always precedes installation and operating procedures.',
};

export const AUTHOR_MODULES: LearningModuleSpec[] = [
  /* -------------------------------------------------------
     TA-01: Technical Writing Fundamentals (17 topics)
  ------------------------------------------------------- */
  {
    id: 'ta-01',
    code: 'TA-01',
    title: 'Technical Writing Fundamentals',
    category: 'author',
    pathScope: 'author',
    shortDescription:
      'Write clear, concise, active-voice instructions with STE rules, safety alerts, controlled terminology, and editorial quality checks.',
    learningOutcomes: [
      'Adapt technical documents to Operators, Installers, Technicians, and Assembly Workers',
      'Write single-action active-voice procedures governed by Simplified Technical English (STE)',
      'Place DANGER/WARNING/CAUTION/NOTICE alerts accurately and eliminate common writing mistakes',
    ],
    estimatedMinutes: 55,
    status: 'available',
    visualKind: 'ta-writing',
    topics: ([
      ['ta-01-t1', 'TA-01.1', 'What Is Technical Writing?', 'Converting complex engineering truth into clear, accurate, task-focused documentation.', 'ste-comparison', ['ms-word', 'adobe-indesign']],
      ['ta-01-t2', 'TA-01.2', 'Importance of Technical Writing', 'Preventing assembly errors, enhancing user safety, and cutting support calls.', 'safety-hierarchy', ['ms-word', 'acrobat-collaboration']],
      ['ta-01-t3', 'TA-01.3', 'Types of Technical Documents', 'Mastering User, Installation, Service, Maintenance, SOPs, Work Instructions, and Release Notes.', 'manual-anatomy', ['ms-word', 'adobe-indesign']],
      ['ta-01-t4', 'TA-01.4', 'Characteristics of Good Technical Writing', 'Clear, Accurate, Concise, Complete, Consistent, User-Focused, Organized, and Action-Oriented.', 'ste-comparison', ['ms-word', 'ai-productivity']],
      ['ta-01-t5', 'TA-01.5', 'Understanding the Target Audience', 'Calibrating detail depth for End Users, Operators, Service Techs, Engineers, and Installers.', 'manual-anatomy', ['ms-word']],
      ['ta-01-t6', 'TA-01.6', 'Principles of Effective Technical Writing', 'Applying the 4 Cs: Clear, Concise, Accurate (SME/CAD-verified), and Consistent terminology.', 'ste-comparison', ['ms-word', 'ai-productivity']],
      ['ta-01-t7', 'TA-01.7', 'Writing Instructions', 'Starting with imperative verbs, maintaining sequence, one action per step, and pre-step warnings.', 'uponor-blueprint', ['ms-word', 'arbortext-editor']],
      ['ta-01-t8', 'TA-01.8', 'Active Voice and Passive Voice', 'Why "Tighten the bolts" outperforms "The bolts should be tightened" in technical manuals.', 'ste-comparison', ['ms-word', 'ai-productivity']],
      ['ta-01-t9', 'TA-01.9', 'Technical Terminology', 'Replacing "thing/stuff/fix/do" with "component/material/install/perform" via a shared glossary.', 'ste-comparison', ['ms-word', 'cat-translation']],
      ['ta-01-t10', 'TA-01.10', 'Safety Messages', 'Structuring prominent pre-step DANGER, WARNING, CAUTION, and NOTICE alerts.', 'safety-hierarchy', ['ms-word', 'adobe-illustrator']],
      ['ta-01-t11', 'TA-01.11', 'Document Structure', 'Organizing Cover, Revision History, TOC, Safety, Product Desc, Install, Operate, Maintain, Parts, Specs.', 'manual-anatomy', ['adobe-indesign', 'arbortext-editor']],
      ['ta-01-t12', 'TA-01.12', 'Formatting Guidelines', 'Deploying heading hierarchy, bullets for options, numbered lists for sequences, tables, and white space.', 'manual-anatomy', ['adobe-indesign', 'ms-word']],
      ['ta-01-t13', 'TA-01.13', 'Common Writing Mistakes', 'Eliminating long sentences, unexplained jargon, inconsistent terms, missing steps, and wrong units.', 'ste-comparison', ['ms-word', 'acrobat-collaboration']],
      ['ta-01-t14', 'TA-01.14', 'Simplified Technical English (STE)', 'Controlled language enforcing short sentences, active voice, approved vocabulary, and zero idioms.', 'ste-comparison', ['arbortext-editor', 'cat-translation']],
      ['ta-01-t15', 'TA-01.15', 'Information Gathering', 'Synthesizing engineering drawings, CAD viewers, STEP files, BOMs, test reports, and SME interviews.', 'bom-structure', ['cad-viewers', 'ccms-plm']],
      ['ta-01-t16', 'TA-01.16', 'Review and Quality Check', 'Verifying technical accuracy, grammar, consistency, safety placement, style guide, and revision control.', 'plm-change-flow', ['acrobat-collaboration', 'ccms-plm']],
      ['ta-01-t17', 'TA-01.17', 'Technical Writing Best Practices', 'Audience calibration, SME verification, visual pairing, procedure bench-testing, and standards alignment.', 'uponor-blueprint', ['ms-word', 'adobe-indesign', 'acrobat-collaboration']],
    ] as const).map(([id, code, title, shortIntro, diag, tools]) =>
      makeTaTopic({
        id,
        code,
        title,
        shortIntro,
        objective: `Apply ${title.toLowerCase()} techniques to produce unambiguous, field-tested procedures.`,
        definition: `${title}: ${shortIntro}`,
        explanation: [
          'Technical writing differs fundamentally from creative or persuasive writing: every word exists to help an operator, installer, or technician finish a physical engineering task accurately and safely on the first attempt.',
          'By combining active imperative verbs, controlled terminology, pre-step safety notices, and structured specification tables (as demonstrated in the Wall Seal PWP reference), authors produce documentation that translates cleanly and passes international audits.',
        ],
        diagramKind: diag,
        toolIds: [...tools],
        stage3:
          id === 'ta-01-t9'
            ? TERMINOLOGY_CLASSIFY_ACTIVITY
            : id === 'ta-01-t10' || id === 'ta-01-t16'
            ? PWP_AUTHOR_AUDIT_ACTIVITY
            : id === 'ta-01-t11'
            ? MANUAL_SEQUENCE_ACTIVITY
            : id === 'ta-01-t7' || id === 'ta-01-t17'
            ? PWP_AUTHOR_SEQUENCE_ACTIVITY
            : STE_REWRITE_ACTIVITY,
        quizQ: {
          question:
            id === 'ta-01-t8'
              ? 'Which sentence uses recommended Active Imperative Voice for a maintenance step?'
              : id === 'ta-01-t14'
              ? 'What does the STE principle "One word = one meaning" prevent?'
              : `Which practice is essential to ${title}?`,
          options:
            id === 'ta-01-t8'
              ? [
                  'Tighten the four cover bolts to 8 Nm.',
                  'The cover bolts ought to be tightened by the operator.',
                  'It is suggested that tightening of bolts occurs.',
                  'Bolts are being tightened carefully.',
                ]
              : id === 'ta-01-t14'
              ? [
                  'Synonym confusion and translation errors when referring to components and actions',
                  'Using tables inside manuals',
                  'Numbered procedural lists',
                  'Including safety warnings',
                ]
              : [
                  shortIntro,
                  'Using creative synonyms for the same component across chapters',
                  'Writing multi-action 60-word paragraphs',
                  'Omitting units of measurement',
                ],
          correctIndex: 0,
          explanation: `Clear active voice, one-word-one-meaning terminology, and logical structure define professional ${title}.`,
        },
      })
    ),
  },

  /* -------------------------------------------------------
     TA-02: Technical Authoring and Documentation Tools (11 topics)
  ------------------------------------------------------- */
  {
    id: 'ta-02',
    code: 'TA-02',
    title: 'Technical Authoring and Documentation Tools',
    category: 'author',
    pathScope: 'author',
    shortDescription:
      'Work across Word, InDesign DTP, XML authoring (Arbortext Editor / Oxygen XML), CCMS reuse, CAT translation, and PDF/HTML5 publishing.',
    learningOutcomes: [
      'Choose between Word/DTP and XML/CCMS pipelines based on manual volume and reuse needs',
      'Explain structured XML authoring, content reuse, and translation memory workflows',
    ],
    estimatedMinutes: 45,
    status: 'available',
    visualKind: 'ta-tools',
    topics: ([
      ['ta-02-t1', 'TA-02.1', 'Technical Authoring Workflow', 'Orchestrating CAD/SME data intake through authoring, DTP/XML layout, review, translation, and release.', ['ms-word', 'adobe-indesign', 'ccms-plm']],
      ['ta-02-t2', 'TA-02.2', 'Word Processing and DTP', 'Using Microsoft Word for SOPs/work instructions and Adobe InDesign master pages for multi-page manuals.', ['ms-word', 'adobe-indesign']],
      ['ta-02-t3', 'TA-02.3', 'XML Authoring', 'Authoring schema-validated S1000D and DITA XML topics in Arbortext Editor and Oxygen XML.', ['arbortext-editor', 'oxygen-xml']],
      ['ta-02-t4', 'TA-02.4', 'Structured Authoring', 'Separating semantic meaning (steps, warnings, parts) from visual styling so outputs scale reliably.', ['arbortext-editor', 'oxygen-xml']],
      ['ta-02-t5', 'TA-02.5', 'Content Reuse', 'Single-sourcing common warnings, specs, and procedures across multiple machine models without copy-paste drift.', ['ccms-plm', 'arbortext-editor']],
      ['ta-02-t6', 'TA-02.6', 'Content Management Systems', 'Managing centralized document storage, user permissions, and approval routing.', ['ccms-plm', 'acrobat-collaboration']],
      ['ta-02-t7', 'TA-02.7', 'Component Content Management Systems', 'Managing granular XML topics/Data Modules (Tridion Docs, Paligo, Windchill/Teamcenter).', ['ccms-plm', 'oxygen-xml']],
      ['ta-02-t8', 'TA-02.8', 'Translation Tools', 'Leveraging SDL Trados Studio, MemoQ, and Smartcat translation memories and glossaries.', ['cat-translation', 'ai-productivity']],
      ['ta-02-t9', 'TA-02.9', 'PDF Publishing', 'Generating print-ready, bookmarked, secured PDF releases with Adobe Acrobat Pro & InDesign.', ['acrobat-collaboration', 'adobe-indesign']],
      ['ta-02-t10', 'TA-02.10', 'HTML5 Publishing', 'Delivering responsive browser-based interactive manuals and searchable WebHelp.', ['oxygen-xml', 'cortona3d']],
      ['ta-02-t11', 'TA-02.11', 'Collaboration and Review Tools', 'Tracking SME markups, tasks, and sign-off cycles via Acrobat, SharePoint, Jira, and Confluence.', ['acrobat-collaboration']],
    ] as const).map(([id, code, title, shortIntro, tools]) =>
      makeTaTopic({
        id,
        code,
        title,
        shortIntro,
        objective: `Select and operate ${title.toLowerCase()} tools cleanly across authoring, reuse, and publishing.`,
        definition: `${title}: ${shortIntro}`,
        explanation: [
          'Technical authoring spans two primary paradigms: layout-oriented desktop publishing (Microsoft Word for SOPs, Adobe InDesign for print manuals) and structured XML/CCMS authoring (PTC Arbortext Editor, Oxygen XML, Tridion Docs, Paligo) where content modules reuse across product variants.',
          'At the end of the pipeline, Computer-Assisted Translation (CAT) tools such as SDL Trados Studio and MemoQ protect XML tags and enforce consistent multi-language terminology before final PDF and HTML5 publishing.',
        ],
        diagramKind: 'techpubs-pipeline',
        toolIds: [...tools],
        stage3: {
          mode: 'classify',
          title: 'Select the Right Authoring & Publishing Tool',
          instructions: 'Match each documentation requirement to the appropriate authoring, CCMS, or localization tool.',
          categories: [
            { id: 'dtp-word', label: 'Word / Adobe InDesign', description: 'SOPs, work instructions, and page-layout manuals' },
            { id: 'xml-ccms', label: 'Arbortext / Oxygen / CCMS', description: 'S1000D/DITA structured reuse & topic management' },
            { id: 'cat-pdf', label: 'Trados / MemoQ / Acrobat Pro', description: 'Multilingual CAT translation & final PDF review' },
          ],
          items: [
            { id: 'at1', label: 'Lay out a 300-page print Installation Manual with master pages & linked SVG art', correctCategoryId: 'dtp-word', explanation: 'Adobe InDesign is the industry standard for page-controlled DTP manuals.' },
            { id: 'at2', label: 'Author reusable S1000D Data Modules validated against XML schemas', correctCategoryId: 'xml-ccms', explanation: 'Arbortext Editor and Oxygen XML manage structured XML and CCMS reuse.' },
            { id: 'at3', label: 'Translate an O&M manual into 8 languages reusing verified technical terminology', correctCategoryId: 'cat-pdf', explanation: 'CAT tools like SDL Trados Studio and MemoQ maintain translation memory and glossaries.' },
          ],
        },
        quizQ: {
          question: 'What is the primary advantage of Content Reuse in a Component Content Management System (CCMS)?',
          options: [
            'Updating a shared safety notice or procedure once automatically updates every manual referencing it',
            'It turns vector illustrations into low-res photos',
            'It eliminates the need for SME technical reviews',
            'It prevents PDF export',
          ],
          correctIndex: 0,
          explanation: 'Single-source content reuse prevents copy-paste drift across product variants and cuts translation costs.',
        },
      })
    ),
  },

  /* -------------------------------------------------------
     TA-03: Technical Manual Development (11 topics)
  ------------------------------------------------------- */
  {
    id: 'ta-03',
    code: 'TA-03',
    title: 'Technical Manual Development',
    category: 'author',
    pathScope: 'author',
    shortDescription:
      'Develop User, Installation, Operation, Maintenance, Service, Troubleshooting, Spare Parts, Work Instructions, Safety, WDM, and QRGs.',
    learningOutcomes: [
      'Architect each manual type around its user environment and task sequence',
      'Integrate visual steps, dimensional/torque tables, and troubleshooting matrices cleanly',
    ],
    estimatedMinutes: 50,
    status: 'available',
    visualKind: 'ta-manuals',
    topics: ([
      ['ta-03-t1', 'TA-03.1', 'User Manuals', 'Friendly, clear guides enabling end users to set up, operate, and safely care for equipment.', 'manual-anatomy'],
      ['ta-03-t2', 'TA-03.2', 'Installation Manuals', 'Site conditions, dimensional clearances, mounting sequences, resin/sealing steps, and torque limits.', 'uponor-blueprint'],
      ['ta-03-t3', 'TA-03.3', 'Operation Manuals', 'Controls identification, startup checks, safe operating envelopes, and shutdown sequences.', 'manual-anatomy'],
      ['ta-03-t4', 'TA-03.4', 'Maintenance Manuals', 'Preventive inspection schedules, lubrication intervals, filter swaps, and LOTO precautions.', 'safety-hierarchy'],
      ['ta-03-t5', 'TA-03.5', 'Service Manuals', 'Workshop teardown, tolerance checks, calibration, reassembly, and testing procedures.', 'bom-structure'],
      ['ta-03-t6', 'TA-03.6', 'Troubleshooting Guides', 'Symptom -> Probable Cause -> Corrective Action diagnostic tables minimizing field downtime.', 'ste-comparison'],
      ['ta-03-t7', 'TA-03.7', 'Spare Parts Documentation', 'Writing clean BOM parts lists synchronized item-for-item with exploded illustration balloons.', 'bom-structure'],
      ['ta-03-t8', 'TA-03.8', 'Work Instructions', 'Shop-floor sequential build cards pairing assembly steps with torque specs and quality sign-offs.', 'doc-lifecycle'],
      ['ta-03-t9', 'TA-03.9', 'Safety Instructions', 'Dedicated front-matter safety chapters plus point-of-action hazard and PPE callouts.', 'safety-hierarchy'],
      ['ta-03-t10', 'TA-03.10', 'Wiring Diagram Manuals', 'Documenting circuit descriptions, connector pinouts, fuse ratings, and symbol legends.', 'balloons-linetypes'],
      ['ta-03-t11', 'TA-03.11', 'Quick Reference Guides', 'Compact, high-signal laminated or pocket guides for immediate operator lookup.', 'uponor-blueprint'],
    ] as const).map(([id, code, title, shortIntro, diag]) =>
      makeTaTopic({
        id,
        code,
        title,
        shortIntro,
        objective: `Structure and author a complete ${title.toLowerCase()} section ready for engineering review.`,
        definition: `${title}: ${shortIntro}`,
        explanation: [
          `Every publication type serves a distinct reader in a distinct setting. An installer working in a wet trench with a Pipe Wall Seal needs large visual checks, exact d/do/di dimensional tables, and Mmax bolt torque specs—not long theory paragraphs.`,
          'Similarly, a service mechanic diagnosing a fault needs Symptom -> Cause -> Remedy tables linked cleanly to Wiring Diagram Manuals and Spare Parts part numbers.',
        ],
        diagramKind: diag,
        toolIds: ['adobe-indesign', 'ms-word', 'arbortext-editor', 'acrobat-collaboration'],
        stage3:
          id === 'ta-03-t2' || id === 'ta-03-t11'
            ? PWP_AUTHOR_SEQUENCE_ACTIVITY
            : id === 'ta-03-t9'
            ? PWP_AUTHOR_AUDIT_ACTIVITY
            : MANUAL_SEQUENCE_ACTIVITY,
        quizQ: {
          question: `Which publication focuses specifically on Symptom -> Probable Cause -> Corrective Action tables for field technicians?`,
          options: ['Troubleshooting Guide', 'Revision History Log', 'Resume Portfolio', 'Cover Page'],
          correctIndex: 0,
          explanation: 'Troubleshooting Guides structure fault symptoms, causes, and corrective checks for rapid diagnostics.',
        },
      })
    ),
  },

  /* -------------------------------------------------------
     TA-04: Technical Documentation Quality and Publishing (10 topics)
  ------------------------------------------------------- */
  {
    id: 'ta-04',
    code: 'TA-04',
    title: 'Technical Documentation Quality and Publishing',
    category: 'author',
    pathScope: 'author',
    shortDescription:
      'Enforce document planning, technical accuracy, terminology management, editorial/customer reviews, approvals, and final release QC.',
    learningOutcomes: [
      'Execute editorial, SME, and customer review workflows without losing change traceability',
      'Apply a complete pre-publishing quality checklist before PDF/HTML5/XML release',
    ],
    estimatedMinutes: 40,
    status: 'available',
    visualKind: 'ta-quality',
    topics: ([
      ['ta-04-t1', 'TA-04.1', 'Document Planning', 'Scoping TOC architecture, page budgets, illustration lists, standards, and localization schedules.'],
      ['ta-04-t2', 'TA-04.2', 'Content Structure', 'Ensuring predictable section flow, cross-references, index completeness, and scannable tables.'],
      ['ta-04-t3', 'TA-04.3', 'Technical Accuracy', 'Validating every measurement, torque, part number, and procedure against SME feedback and prototypes.'],
      ['ta-04-t4', 'TA-04.4', 'Terminology Management', 'Maintaining centralized termbases so multiple writers and translators use identical component nouns.'],
      ['ta-04-t5', 'TA-04.5', 'Revision Control', 'Managing draft, review, approved, and obsoleted baselines cleanly in PLM/CCMS.'],
      ['ta-04-t6', 'TA-04.6', 'Editorial Review', 'Checking STE compliance, active voice, grammar, heading consistency, and safety alert formatting.'],
      ['ta-04-t7', 'TA-04.7', 'Customer Review', 'Logging client comments systematically, tracking resolutions, and avoiding unapproved scope drift.'],
      ['ta-04-t8', 'TA-04.8', 'Document Approval', 'Collecting formal Author, Technical Lead, QA, and Engineering sign-off signatures/timestamps.'],
      ['ta-04-t9', 'TA-04.9', 'Publishing Formats', 'Configuring print-ready PDF/X, accessible digital PDF, responsive HTML5, and S1000D IETMs.'],
      ['ta-04-t10', 'TA-04.10', 'Final Quality Checklist', 'Pre-release audit verifying TOC links, bookmarks, graphics resolution, safety blocks, and rev logs.'],
    ] as const).map(([id, code, title, shortIntro]) =>
      makeTaTopic({
        id,
        code,
        title,
        shortIntro,
        objective: `Execute ${title.toLowerCase()} gates to guarantee error-free publication delivery.`,
        definition: `${title}: ${shortIntro}`,
        explanation: [
          'Quality cannot be added at the last hour before PDF export. Professional documentation teams embed planning, terminology glossaries, SME technical reviews, editorial audits, and customer comment tracking throughout execution.',
          'Before any release package leaves the team, a final quality checklist verifies page numbers, cross-references, illustration-to-BOM parity, safety alert prominence, and revision log accuracy.',
        ],
        diagramKind: 'plm-change-flow',
        toolIds: ['acrobat-collaboration', 'ccms-plm', 'adobe-indesign', 'cat-translation'],
        stage3: PWP_AUTHOR_AUDIT_ACTIVITY,
        quizQ: {
          question: `Why must customer review comments be logged and resolved before final document approval?`,
          options: [
            'To maintain audit traceability and ensure requested engineering or clarity fixes are verified prior to release',
            'To avoid updating revision numbers',
            'So illustrators can delete leader lines',
            'To bypass SME verification',
          ],
          correctIndex: 0,
          explanation: 'Logging and verifying review comments guarantees traceability and prevents unresolved defects from shipping.',
        },
      })
    ),
  },

  /* -------------------------------------------------------
     TA-05: Industry-Specific Technical Authoring (8 topics)
  ------------------------------------------------------- */
  {
    id: 'ta-05',
    code: 'TA-05',
    title: 'Industry-Specific Technical Authoring',
    category: 'author',
    pathScope: 'author',
    shortDescription:
      'Author industry-aligned manuals for Aerospace, Automotive, Rail, Agriculture, Renewable Energy, plus In-Progress tracks.',
    learningOutcomes: [
      'Differentiate manual suites across Aerospace, Automotive/Rail/Agri, and Renewable Energy',
      'Recognize In-Progress status for Building Solutions and Oil & Gas tracks honestly',
    ],
    estimatedMinutes: 35,
    status: 'available',
    visualKind: 'ta-industry',
    topics: ([
      ['ta-05-t1', 'TA-05.1', 'Aerospace Publications', 'Authoring IPC, CMM, AMM, SRM, WDM, and Service Bulletins under ATA iSpec 2200 & S1000D.', 'available'],
      ['ta-05-t2', 'TA-05.2', 'Automotive Publications', 'Structuring Owner Manuals, EV Charging IMs, Service Manuals, WDMs, and SPCs.', 'available'],
      ['ta-05-t3', 'TA-05.3', 'Rail Documentation', 'Developing fleet O&M, installation, WDM, QRG, and SPC documentation under rail safety rules.', 'available'],
      ['ta-05-t4', 'TA-05.4', 'Agricultural Equipment Manuals', 'Writing intuitive tractor/harvester operator, safety, QRG, and service guides.', 'available'],
      ['ta-05-t5', 'TA-05.5', 'Renewable Energy Documentation', 'Authoring Wind/Solar IM, O&M, WDM, SPC/SPL, and high-voltage emergency QRGs.', 'available'],
      ['ta-05-t6', 'TA-05.6', 'Building Solutions (In-Progress)', 'Curriculum status: Marked In-Progress in training matrix; PWP installation manual used as structural study.', 'in-progress'],
      ['ta-05-t7', 'TA-05.7', 'Oil and Gas Documentation (In-Progress)', 'Curriculum status: Marked In-Progress in training matrix; complete domain packages pending release.', 'in-progress'],
      ['ta-05-t8', 'TA-05.8', 'Industry-Specific Manual Types', 'Cross-sector comparison ensuring teams never apply the wrong publication structure to a new client.', 'available'],
    ] as const).map(([id, code, title, shortIntro, status]) =>
      makeTaTopic({
        id,
        code,
        title,
        shortIntro,
        status,
        objective:
          status === 'in-progress'
            ? `Understand the roadmap status of ${title} without fabricating unverified procedures.`
            : `Select and structure the exact publication set expected in ${title}.`,
        definition: `${title}: ${shortIntro}`,
        explanation:
          status === 'in-progress'
            ? [
                `Per the supplied curriculum spreadsheet, ${title.replace(' (In-Progress)', '')} is marked In-Progress. No fabricated sector procedures are shown until validated engineering packages are released.`,
                'You can still inspect the Wall Seal PWP reference case study in Stage 3 to practice procedural sequencing and safety mapping.',
              ]
            : [
                'Not every industry uses the same publication structure. Commercial Aerospace mandates ATA/S1000D AMM, CMM, SRM, IPC, WDM, and Service Bulletins, whereas Automotive (2W/3W/4W), Rail, Agriculture, Heavy Engineering, and Renewable Energy center around SPC/SPL, WDM, IM, O&M, and QRG suites.',
                'Mastering these distinctions ensures Technical Authors deliver the exact manual architecture expected by each client.',
              ],
        diagramKind: id === 'ta-05-t6' ? 'uponor-blueprint' : 'manual-anatomy',
        toolIds: ['arbortext-editor', 'adobe-indesign', 'cat-translation', 'acrobat-collaboration'],
        stage3:
          id === 'ta-05-t6'
            ? PWP_AUTHOR_SEQUENCE_ACTIVITY
            : {
                mode: 'classify',
                title: 'Map Publications to the Correct Engineering Sector',
                instructions: 'Assign each publication package to Aerospace, Automotive/Rail/Agri/Heavy, or Renewable Energy.',
                categories: [
                  { id: 'aero', label: 'Aerospace', description: 'IPC, CMM, AMM, SRM, WDM, SB' },
                  { id: 'auto-rail', label: 'Automotive / Rail / Agri / Heavy', description: 'SPC, WDM, IM, O&M, QRG' },
                  { id: 'renew', label: 'Renewable Energy', description: 'SPC/SPL, WDM, IM, O&M, QRG' },
                ],
                items: [
                  { id: 'ia1', label: 'Aircraft Maintenance Manual (AMM) & Service Bulletin (SB)', correctCategoryId: 'aero', explanation: 'Core Aerospace deliverables per the training matrix.' },
                  { id: 'ia2', label: '2W/4W Vehicle WDM, Spare Parts Catalogue & Operator QRG', correctCategoryId: 'auto-rail', explanation: 'Core Automotive/Rail/Agri/Heavy suite.' },
                  { id: 'ia3', label: 'Solar Plant Spare Parts List (SPL), Commissioning IM & High-Voltage O&M', correctCategoryId: 'renew', explanation: 'Core Renewable Energy documentation package.' },
                ],
              },
        quizQ: {
          question:
            status === 'in-progress'
              ? `How are Building Solutions and Oil & Gas represented in the curriculum matrix?`
              : `Which industry suite explicitly includes AMM, CMM, SRM, IPC, WDM, and Service Bulletins?`,
          options:
            status === 'in-progress'
              ? ['Marked as In-Progress upcoming learning areas', 'Replaced by Aerospace SRM', 'Deleted permanently', 'Marked as completed 2010 archive']
              : ['Aerospace', 'Residential Furniture', 'Retail Grocery', 'Fashion Packaging'],
          correctIndex: 0,
          explanation:
            status === 'in-progress'
              ? 'Both tracks are marked In-Progress in the supplied spreadsheet.'
              : 'Aerospace relies on IPC, CMM, AMM, SRM, WDM, and Service Bulletins.',
        },
      })
    ),
  },
];
