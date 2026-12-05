import type {
  ComparisonTable,
  ConceptBlock,
  LearningModuleSpec,
  LearningTopic,
  QuizQuestionItem,
  TechnicalDiagramSpec,
  TopicActivitySpec,
} from '../../types/techPubs';

interface TopicSeed {
  id: string;
  code: string;
  title: string;
  shortIntro: string;
  learningObjective: string;
  definition: string;
  explanation: string[];
  keyConcepts: ConceptBlock[];
  terminology: ConceptBlock[];
  diagrams: TechnicalDiagramSpec[];
  comparisonTable?: ComparisonTable;
  exampleTitle: string;
  exampleContext: string;
  examplePoints: string[];
  keyTakeaways: string[];
  toolsOverview: string;
  toolIds: string[];
  references: string[];
  ioFlow: { input: string; process: string; output: string };
  workflowSteps: string[];
  useCases: { industry: string; application: string }[];
  stage3: TopicActivitySpec;
  quiz: QuizQuestionItem[];
}

function makeTopic(s: TopicSeed): LearningTopic {
  return {
    id: s.id,
    code: s.code,
    title: s.title,
    shortIntro: s.shortIntro,
    learningObjective: s.learningObjective,
    status: 'available',
    stage1: {
      definition: s.definition,
      explanation: s.explanation,
      keyConcepts: s.keyConcepts,
      terminology: s.terminology,
      diagrams: s.diagrams,
      comparisonTable: s.comparisonTable,
      realWorldExample: {
        title: s.exampleTitle,
        context: s.exampleContext,
        points: s.examplePoints,
      },
      keyTakeaways: s.keyTakeaways,
    },
    stage2: {
      overview: s.toolsOverview,
      toolIds: s.toolIds,
      engineeringReferences: s.references,
      inputOutputExample: s.ioFlow,
      workflowSteps: s.workflowSteps,
      useCases: s.useCases,
    },
    stage3: s.stage3,
    stage4: {
      title: `${s.code} Knowledge Check — ${s.title}`,
      passingPercent: 70,
      questions: s.quiz,
    },
  };
}

/* =========================================================
   REUSABLE TOPIC-MATCHED ACTIVITIES & QUIZZES PER MODULE
========================================================= */

export const FOUNDATION_MODULES: LearningModuleSpec[] = [
  /* -------------------------------------------------------
     MOD-01: Introduction to Technical Documentation
  ------------------------------------------------------- */
  {
    id: 'mod-01',
    code: 'MOD-01',
    title: 'Introduction to Technical Documentation',
    category: 'foundation',
    pathScope: 'shared',
    shortDescription:
      'Discover how complex engineering data becomes clear, structured, and safe technical publications across global industries.',
    learningOutcomes: [
      'Define technical documentation and explain its role across product lifecycles',
      'Identify core technical manual categories and target engineering audiences',
      'Compare Technical Illustrator and Technical Author responsibilities and career growth',
    ],
    estimatedMinutes: 35,
    status: 'available',
    visualKind: 'foundation-intro',
    topics: [
      makeTopic({
        id: 'mod-01-t1',
        code: 'MOD-01.1',
        title: 'What is Technical Documentation?',
        shortIntro: 'Converting complex engineering designs into clear, accurate information for real-world users.',
        learningObjective: 'Define technical documentation and explain how it bridges engineering teams and end users.',
        definition:
          'Technical Documentation is the organized creation, management, and maintenance of technical information that explains how a product, system, or equipment should be installed, operated, maintained, repaired, or manufactured.',
        explanation: [
          'Engineering teams generate 3D CAD models, Bills of Materials (BOM), schematics, and design specifications during product development. However, operators, service technicians, and assembly workers cannot work directly from raw CAD files.',
          'Technical documentation transforms that engineering truth into audience-specific manuals, diagrams, exploded views, and step-by-step instructions so every user can complete tasks safely and accurately.',
        ],
        keyConcepts: [
          { term: 'Engineering-to-User Bridge', detail: 'Translates raw design data into structured human-readable guidance.' },
          { term: 'Audience Adaptation', detail: 'Operators, service engineers, and assembly teams each need tailored formats.' },
          { term: 'Lifecycle Continuity', detail: 'Documentation supports installation, operation, troubleshooting, repair, and spare parts ordering.' },
        ],
        terminology: [
          { term: 'Technical Publication', detail: 'Controlled deliverable combining structured text, visuals, and specifications.' },
          { term: 'BOM (Bill of Materials)', detail: 'Master list of parts, quantities, and part numbers defining a product assembly.' },
          { term: 'SME (Subject Matter Expert)', detail: 'Design, test, or service engineer who validates technical accuracy.' },
        ],
        diagrams: [
          {
            id: 'mod01-pipeline',
            kind: 'techpubs-pipeline',
            title: 'Engineering Information to End-User Publication Flow',
            caption: 'How CAD models, BOMs, and engineering specs pass through illustration and authoring to reach field teams.',
            intendedVisualNote: '6-stage horizontal engineering workflow schematic from Engineering Info to End User.',
          },
        ],
        exampleTitle: 'Tractor Without an Operator Manual',
        exampleContext: 'Delivering heavy agricultural machinery without documentation causes immediate operational blind spots.',
        examplePoints: [
          'Operators do not know the safe startup or PTO engagement sequence.',
          'Preventive maintenance intervals and fluid specs remain unknown.',
          'Dashboard warning symbols cannot be interpreted correctly.',
          'Replacement spare parts cannot be identified or ordered accurately.',
        ],
        keyTakeaways: [
          'Technical documentation turns complex engineering data into safe, actionable information.',
          'Both visual communication and structured text work together in every publication.',
          'Documentation is maintained across the entire product lifecycle, not written once and forgotten.',
        ],
        toolsOverview: 'At the entry stage, documentation teams inspect CAD geometry and assemble structured source notes before illustration or layout begins.',
        toolIds: ['cad-viewers', 'ms-word', 'acrobat-collaboration'],
        references: ['3D CAD / STEP Geometry', 'Approved Bill of Materials (BOM)', 'Engineering Specifications & Test Reports'],
        ioFlow: {
          input: 'Raw CAD model + Engineering BOM + SME notes',
          process: 'Audience analysis, visual extraction, structured procedural drafting',
          output: 'Controlled User, Service, or Installation Manual',
        },
        workflowSteps: [
          'Collect CAD, BOM, and requirement specifications.',
          'Identify user role and required documentation deliverable.',
          'Develop synchronized illustrations and structured instructions.',
        ],
        useCases: [
          { industry: 'Agriculture & Heavy Engineering', application: 'Operator manuals & field maintenance schedules for tractors and excavators' },
          { industry: 'Aerospace', application: 'Component Maintenance Manuals and Illustrated Parts Catalogues' },
        ],
        stage3: {
          mode: 'classify',
          title: 'Match Engineering Inputs to Documentation Outputs',
          instructions: 'Classify each artifact into whether it is an Engineering Input Source or a Finished Technical Publication.',
          categories: [
            { id: 'input', label: 'Engineering Input Source', description: 'Raw data received from R&D / Design teams' },
            { id: 'output', label: 'Technical Publication Output', description: 'Structured deliverable prepared for users or technicians' },
          ],
          items: [
            { id: 'c1', label: 'Neutral 3D STEP Assembly (.stp)', correctCategoryId: 'input', explanation: 'STEP files are raw CAD geometry used as input for illustrations and product study.' },
            { id: 'c2', label: 'Operation & Maintenance Manual (O&M)', correctCategoryId: 'output', explanation: 'O&M manuals translate engineering knowledge into safe user & servicing procedures.' },
            { id: 'c3', label: 'Approved Bill of Materials (BOM)', correctCategoryId: 'input', explanation: 'BOM lists part numbers and quantities needed to build parts catalogues and manuals.' },
            { id: 'c4', label: 'Spare Parts Catalogue (SPC)', correctCategoryId: 'output', explanation: 'SPC pairs exploded views with part numbers so teams can order replacement parts.' },
          ],
        },
        quiz: [
          {
            id: 'q-m1t1-1',
            question: 'What is the primary goal of Technical Documentation?',
            options: [
              'To promote products with persuasive marketing slogans',
              'To convert complex engineering data into clear, safe, user-friendly information',
              'To replace CAD software during mechanical design',
              'To store raw financial invoices for customers',
            ],
            correctIndex: 1,
            explanation: 'Technical documentation translates complex engineering data into accurate, accessible information for safe installation, operation, and maintenance.',
          },
          {
            id: 'q-m1t1-2',
            scenario: 'A workshop receives a brand-new hydraulic tractor without any manual.',
            question: 'Which consequence directly results from missing technical documentation?',
            options: [
              'Faster spare parts ordering',
              'Lower warranty claims',
              'Unknown maintenance intervals, misread warnings, and unsafe operation',
              'Automatic ISO 9001 certification',
            ],
            correctIndex: 2,
            explanation: 'Without documentation, operators miss startup steps, safety symbols, maintenance intervals, and spare part numbers.',
          },
        ],
      }),
      makeTopic({
        id: 'mod-01-t2',
        code: 'MOD-01.2',
        title: 'Why Technical Documentation Is Important',
        shortIntro: 'Safety protection, reduced support cost, regulatory compliance, and organizational knowledge retention.',
        learningObjective: 'Evaluate the business, safety, legal, and operational impact of accurate technical documentation.',
        definition:
          'Technical documentation protects end users from injury, prevents costly equipment damage, fulfills statutory and ISO safety requirements, and preserves institutional product knowledge.',
        explanation: [
          'Without clear instructions, technicians guess disassembly sequences, causing warranty failures and extended downtime. Customer support desks become overloaded answering basic operating questions.',
          'Regulations such as EU Machinery compliance and ISO machinery safety standards legally require accurate instruction handbooks covering safe installation, operation, maintenance, and disposal.',
        ],
        keyConcepts: [
          { term: 'Product Safety', detail: 'Clear warnings, PPE alerts, and LOTO steps prevent workplace accidents.' },
          { term: 'Cost Reduction', detail: 'Self-service troubleshooting and exact part numbers shrink field service calls.' },
          { term: 'Legal & Regulatory Compliance', detail: 'Standards like ISO 20607 and IEC/IEEE 82079-1 mandate structured instructions.' },
        ],
        terminology: [
          { term: 'Downtime', detail: 'Time equipment remains non-operational due to repair delays or missing part info.' },
          { term: 'Knowledge Retention', detail: 'Capturing design and servicing know-how beyond individual employees.' },
        ],
        diagrams: [
          {
            id: 'mod01-safety',
            kind: 'safety-hierarchy',
            title: 'How Documentation Prevents Risk Across Operations',
            caption: 'Standardized safety alerts and procedural clarity reduce accidents and repair errors.',
            intendedVisualNote: '4-tier safety communication matrix (Danger, Warning, Caution, Notice).',
          },
        ],
        exampleTitle: 'Wall Seal PWP Field Risk Reduction',
        exampleContext: 'Waterproof pipe wall seals fail if sleeve alignment or fastener torque is guessed on site.',
        examplePoints: [
          'Visual Flush-Check panels prevent misaligned seals before backfilling.',
          'Explicit Mmax torque values (M6 vs M8) stop stripped bolts or under-compressed gaskets.',
          'PPE cutting icons warn installers before using rotary saws.',
        ],
        keyTakeaways: [
          'Documentation is a safety-critical engineering deliverable, not an optional afterthought.',
          'Accurate manuals reduce warranty claims, repeat service visits, and support tickets.',
          'Written and visual standards protect both end users and manufacturers legally.',
        ],
        toolsOverview: 'Authors and QA teams verify regulatory completeness and safety formatting using authoring and PDF review tools.',
        toolIds: ['ms-word', 'acrobat-collaboration'],
        references: ['ISO 20607 Machinery Safety', 'IEC/IEEE 82079-1 Instructions for Use', 'Product Risk Assessment'],
        ioFlow: {
          input: 'Hazard analysis + Field failure reports',
          process: 'Embed preventive warnings, troubleshooting trees, and clear tolerances',
          output: 'Compliant manual reducing field errors and support volume',
        },
        workflowSteps: [
          'Review engineering risk assessment.',
          'Insert standardized safety alerts ahead of hazardous steps.',
          'Validate procedures with service technicians.',
        ],
        useCases: [
          { industry: 'Medical & Renewable Energy', application: 'Regulatory safety compliance and zero-error servicing instructions' },
          { industry: 'Automotive', application: 'Lowering dealer diagnostic time via structured troubleshooting trees' },
        ],
        stage3: {
          mode: 'audit',
          title: 'Spot Documentation Risks Before Release',
          instructions: 'Review this equipment manual draft and flag lines that expose the company to safety or support risks.',
          artifactTitle: 'Field Pump Quick-Start Draft',
          artifactLines: [
            {
              id: 'imp-1',
              label: 'Line 01',
              content: 'Ensure the pump electrical enclosure is grounded per local electrical code prior to startup.',
              hasIssue: false,
              fixSuggestion: 'Compliant prerequisite instruction.',
            },
            {
              id: 'imp-2',
              label: 'Line 02',
              content: 'Open the inspection hatch anytime to check rotating blades; turn off power afterward if needed.',
              hasIssue: true,
              issueType: 'Critical Safety Sequencing Error',
              fixSuggestion: 'Must isolate power and apply LOTO BEFORE opening any guard covering rotating parts.',
            },
            {
              id: 'imp-3',
              label: 'Line 03',
              content: 'Order replacement seal kit by contacting support and describing "the rubber ring inside."',
              hasIssue: true,
              issueType: 'Missing Part Number / High Support Cost',
              fixSuggestion: 'Reference exact Spare Parts Catalogue figure, balloon number, and BOM part number.',
            },
          ],
        },
        quiz: [
          {
            id: 'q-m1t2-1',
            question: 'Which of the following is a direct operational benefit of accurate technical documentation?',
            options: [
              'It eliminates the need for manufacturing drawings',
              'It reduces customer support requests and speeds up technician troubleshooting',
              'It allows companies to skip engineering testing',
              'It removes the need for revision numbers',
            ],
            correctIndex: 1,
            explanation: 'Well-structured troubleshooting guides and parts manuals cut support call volume and shorten repair times.',
          },
          {
            id: 'q-m1t2-2',
            question: 'Why is documentation considered critical for legal compliance?',
            options: [
              'Standards such as ISO 20607 and IEC/IEEE 82079-1 mandate safe operating and hazard instructions',
              'Marketing teams require extra pages for brochures',
              'CAD models cannot be exported without manuals',
              'It replaces product warranties',
            ],
            correctIndex: 0,
            explanation: 'Machinery and consumer regulations require clear safety instructions, risk warnings, and lifecycle guidance.',
          },
        ],
      }),
      makeTopic({
        id: 'mod-01-t3',
        code: 'MOD-01.3',
        title: 'Where Technical Documentation Is Used',
        shortIntro: 'Ten core engineering industries relying on technical authors and illustrators globally.',
        learningObjective: 'Identify the primary engineering sectors that use technical documentation and match typical products to manuals.',
        definition:
          'Technical documentation is required in every engineered sector—from Automotive, Aerospace, and Heavy Engineering to Medical Devices, Marine, Oil & Gas, and Renewable Energy.',
        explanation: [
          'Different industries face distinct operating environments, safety hazards, and regulatory standards. While an aerospace publication team works under ASD S1000D or ATA iSpec 2200, an agricultural equipment team focuses heavily on operator safety and exploded spare parts catalogues.',
          'Regardless of domain, complex engineered products depend on clear visual and textual documentation across manufacturing, commissioning, service, and end-of-life.',
        ],
        keyConcepts: [
          { term: 'High-Regulation Sectors', detail: 'Aerospace, Medical, and Oil & Gas demand strict traceability and XML/ISO compliance.' },
          { term: 'Field-Service Sectors', detail: 'Heavy Engineering, Agriculture, and Automotive rely heavily on SPCs, WDMs, and service manuals.' },
        ],
        terminology: [
          { term: 'Aerospace IPC/AMM', detail: 'Illustrated Parts Catalogue and Aircraft Maintenance Manual.' },
          { term: 'WDM', detail: 'Wiring Diagram Manual used in Automotive, Aerospace, Rail, and Energy.' },
        ],
        diagrams: [
          {
            id: 'mod01-ind-table',
            kind: 'manual-anatomy',
            title: 'Engineering Sectors & Deliverable Footprint',
            caption: 'Representative products and manuals across the 10 engineering industries.',
            intendedVisualNote: 'Structured industry-to-manual matrix showing document types across engineering domains.',
          },
        ],
        comparisonTable: {
          caption: '10 Engineering Industries Using Technical Documentation (Module 1 Source)',
          headers: ['Industry', 'Representative Equipment', 'Key Technical Publications'],
          rows: [
            ['Automotive', 'Cars, Trucks, 2W/3W, EVs', "Owner's Manual, Service Manual, WDM, SPC"],
            ['Aerospace', 'Commercial & Defence Aircraft', 'AMM, IPC, CMM, SRM, WDM, Service Bulletins'],
            ['Heavy Engineering', 'Excavators, Cranes, Loaders', 'O&M Manual, Installation Manual, SPC, WDM'],
            ['Agriculture', 'Tractors, Harvesters', 'Operator Manual, SPC, Service Manual, QRG'],
            ['Medical', 'MRI, CT Scanners, Surgical Units', 'Instructions for Use (IFU), Compliance & Service Docs'],
            ['Oil & Gas', 'Pumps, Valves, Process Skids', 'Commissioning, Safety & Maintenance Manuals (Track In-Progress)'],
            ['Marine', 'Ships, Naval Propulsion', 'IETM, O&M Manuals, Parts Catalogues'],
            ['Renewable Energy', 'Wind Turbines, Solar Inverters', 'IM, O&M, WDM, SPC/SPL, QRG'],
            ['Construction', 'Building Solutions & Site Gear', 'Installation Guides, Pipe/Seal Systems (Track In-Progress)'],
            ['Electronics', 'Consumer & Industrial Devices', 'User Guides, Quick Reference Guides, Release Notes'],
          ],
        },
        exampleTitle: 'EV Charging & Vehicle Package',
        exampleContext: 'An electric vehicle program requires distinct publications for drivers, installers, and high-voltage technicians.',
        examplePoints: [
          "Owner's Manual explains dashboard indicators and charging safety.",
          'Installation Manual guides wall-box charger mounting and earthing.',
          'WDM & Service Manual support workshop technicians on high-voltage harnesses.',
        ],
        keyTakeaways: [
          'Ten major engineering industries provide continuous demand for Tech Pubs professionals.',
          'Each sector tailors manual depth and standards to its regulatory and field environment.',
        ],
        toolsOverview: 'Cross-industry teams rely on Enterprise CAD viewers and DTP/XML suites tailored to each sector standard.',
        toolIds: ['cad-systems', 'adobe-indesign', 'arbortext-editor'],
        references: ['Sector Publication Matrices', 'ISO / ATA / S1000D Industry Specifications'],
        ioFlow: {
          input: 'Industry product portfolio + Regulatory framework',
          process: 'Map manual suite to operator, installer, and maintainer roles',
          output: 'Sector-compliant documentation package',
        },
        workflowSteps: [
          'Identify industry sector and governing standards.',
          'Select required publication suite (IM, O&M, SPC/IPC, WDM, QRG).',
          'Deliver role-calibrated text and illustrations.',
        ],
        useCases: [
          { industry: 'Renewable Energy', application: 'Wind turbine pitch-system maintenance & high-voltage WDM' },
          { industry: 'Heavy Engineering', application: 'Excavator hydraulic circuit diagrams and exploded parts lists' },
        ],
        stage3: {
          mode: 'classify',
          title: 'Route Manuals to Their Primary Engineering Industry',
          instructions: 'Match each industry-specific publication example to the right sector.',
          categories: [
            { id: 'aero', label: 'Aerospace', description: 'Regulated aviation maintenance & airframe standards' },
            { id: 'auto-heavy', label: 'Automotive / Heavy / Agri', description: 'Vehicles, tractors, excavators & rail equipment' },
            { id: 'energy', label: 'Renewable Energy', description: 'Wind turbines, solar plants & grid inverters' },
          ],
          items: [
            { id: 'ind-1', label: 'Aircraft Maintenance Manual (AMM) & Structural Repair Manual (SRM)', correctCategoryId: 'aero', explanation: 'AMM and SRM are core aviation/aerospace manuals under ATA/S1000D.' },
            { id: 'ind-2', label: 'Tractor Spare Parts Catalogue (SPC) & EV Charging Installation Guide', correctCategoryId: 'auto-heavy', explanation: 'Automotive, agricultural, and heavy engineering rely on SPCs and IMs.' },
            { id: 'ind-3', label: 'Wind Turbine Rotor LOTO O&M Manual & Solar Inverter WDM', correctCategoryId: 'energy', explanation: 'Renewable energy relies on O&M, IM, WDM, and SPC/SPL suites.' },
            { id: 'ind-4', label: 'Component Maintenance Manual (CMM) & Service Bulletin (SB)', correctCategoryId: 'aero', explanation: 'CMM and Service Bulletins govern aerospace component overhaul and modifications.' },
          ],
        },
        quiz: [
          {
            id: 'q-m1t3-1',
            question: 'Which manual type is specific to Aerospace structural airframe repairs?',
            options: [
              'Quick Reference Guide (QRG)',
              'Structural Repair Manual (SRM)',
              'Installation Manual (IM)',
              'Marketing Brochure',
            ],
            correctIndex: 1,
            explanation: 'The Structural Repair Manual (SRM) is an aerospace-specific publication covering airframe damage limits and approved repairs.',
          },
          {
            id: 'q-m1t3-2',
            question: 'Which set of industries commonly shares SPC, WDM, IM, O&M, and QRG deliverables?',
            options: [
              'Automotive, Rail, Agriculture, and Heavy Engineering',
              'Retail Fashion and Food Packaging',
              'Residential Real Estate Agencies',
              'Print Newspapers',
            ],
            correctIndex: 0,
            explanation: 'Per the curriculum matrix, Automotive (2W/3W/4W), Rail, Agricultural Equipment, and Heavy Engineering share that 5-manual core set.',
          },
        ],
      }),
      makeTopic({
        id: 'mod-01-t4',
        code: 'MOD-01.4',
        title: 'Types of Technical Documentation',
        shortIntro: 'The seven lifecycle categories: User, Service, Manufacturing, Engineering, Spare Parts, Electrical, and Compliance.',
        learningObjective: 'Classify technical documents into their seven lifecycle categories and explain each category’s audience.',
        definition:
          'Technical documentation spans seven functional groups—User, Service, Manufacturing, Engineering, Spare Parts, Electrical, and Compliance—each serving a specific stakeholder along the product lifecycle.',
        explanation: [
          'A common beginner mistake is calling every document a "User Manual." In industry, a shop-floor technician needs Work Instructions or SOPs, a field mechanic needs a Service Manual and Wiring Diagram Manual, and a procurement officer needs an Illustrated Parts Catalogue.',
          'Understanding these seven categories allows authors and illustrators to structure content depth, tone, and visual detail appropriately for each audience.',
        ],
        keyConcepts: [
          { term: 'User vs. Service Docs', detail: 'User docs cover safe operation; Service docs cover disassembly, diagnostics, and repair.' },
          { term: 'Spare Parts Docs', detail: 'Combines exploded illustrations, item balloons, and BOM tables for exact part ordering.' },
          { term: 'Compliance Docs', detail: 'Includes Risk Assessments, Safety Instructions, CE, and ISO files.' },
        ],
        terminology: [
          { term: 'SOP', detail: 'Standard Operating Procedure for repeatable shop-floor manufacturing tasks.' },
          { term: 'IPC / SPC', detail: 'Illustrated Parts Catalogue / Spare Parts Catalogue.' },
        ],
        diagrams: [
          {
            id: 'mod01-doctypes',
            kind: 'manual-anatomy',
            title: 'Seven Categories of Technical Documentation',
            caption: 'Each lifecycle stakeholder receives a dedicated document type.',
            intendedVisualNote: 'Structured breakdown of all 7 documentation categories and their sub-documents.',
          },
        ],
        comparisonTable: {
          caption: 'The 7 Document Categories & Audiences',
          headers: ['Category', 'Primary Audience', 'Representative Deliverables'],
          rows: [
            ['User Documentation', 'End Users & Operators', 'User Manual, Operator Manual, Quick Start Guide, Installation Manual'],
            ['Service Documentation', 'Service & Maintenance Engineers', 'Service Manual, Maintenance Manual, Repair Manual, Troubleshooting Guide'],
            ['Manufacturing Documentation', 'Production & Assembly Teams', 'Assembly Instructions, Work Instructions, Process Sheets, SOP'],
            ['Engineering Documentation', 'R&D & Design Teams', 'CAD Drawings, Engineering Specs, Design Calculations, BOM'],
            ['Spare Parts Documentation', 'Parts & Procurement Teams', 'IPC, SPC, Exploded View Drawings, Parts Lists'],
            ['Electrical Documentation', 'Electrical & Controls Technicians', 'Wiring Diagrams (WDM), Circuit Diagrams, Connector Views, Harness Drawings'],
            ['Compliance Documentation', 'Quality, Auditors & Regulators', 'Risk Assessment, Safety Instructions, CE Docs, ISO Docs'],
          ],
        },
        exampleTitle: 'Single Industrial Pump, Multiple Deliverables',
        exampleContext: 'A centrifugal pump manufacturer produces distinct documents from one CAD assembly.',
        examplePoints: [
          'Plant Operator reads the User/Operator Manual for daily startup/shutdown.',
          'Site Installer reads the Installation Manual for foundation bolts & shaft alignment.',
          'Maintenance Mechanic uses the Service Manual & SPC to order and replace mechanical seals.',
        ],
        keyTakeaways: [
          'There are seven distinct documentation categories across engineering lifecycles.',
          'Document content, tone, and illustration style must match the reader’s job role.',
        ],
        toolsOverview: 'Authors and illustrators use CAD viewers, IsoDraw, InDesign, and XML editors depending on the document category.',
        toolIds: ['arbortext-isodraw', 'adobe-indesign', 'ms-word'],
        references: ['Product Lifecycle Audience Map', 'BOM & Wiring Harness Releases'],
        ioFlow: {
          input: 'Product CAD + BOM + Electrical Schematics',
          process: 'Filter detail level by target stakeholder (operator vs. technician vs. factory)',
          output: 'Category-aligned manual (IM, O&M, SPC, WDM, or SOP)',
        },
        workflowSteps: [
          'Determine target user task (install, operate, assemble, repair, order parts, or comply).',
          'Select matching documentation category.',
          'Apply appropriate visual & procedural template.',
        ],
        useCases: [
          { industry: 'Manufacturing', application: 'Work Instructions and SOPs guiding shop-floor assembly stations' },
          { industry: 'Automotive & Rail', application: 'Connector pinouts and harness routing inside Wiring Diagram Manuals' },
        ],
        stage3: {
          mode: 'classify',
          title: 'Classify Deliverables into Lifecycle Categories',
          instructions: 'Assign each deliverable to its correct technical documentation category.',
          categories: [
            { id: 'user-srv', label: 'User / Service Docs', description: 'For operators, installers, and repair technicians' },
            { id: 'mfg-eng', label: 'Manufacturing / Engineering', description: 'For production assembly and design teams' },
            { id: 'parts-elec', label: 'Spare Parts / Electrical', description: 'For parts ordering and wiring tracing' },
          ],
          items: [
            { id: 'dt1', label: 'Standard Operating Procedure (SOP) & Work Instructions', correctCategoryId: 'mfg-eng', explanation: 'Prepared for production and shop-floor manufacturing teams.' },
            { id: 'dt2', label: 'Illustrated Parts Catalogue (IPC) & Exploded Parts List', correctCategoryId: 'parts-elec', explanation: 'Prepared for identifying and ordering replacement spare parts.' },
            { id: 'dt3', label: 'Troubleshooting Guide & Repair Manual', correctCategoryId: 'user-srv', explanation: 'Prepared for service engineers diagnosing and repairing faults.' },
            { id: 'dt4', label: 'Wiring Diagram Manual (WDM) & Harness Drawing', correctCategoryId: 'parts-elec', explanation: 'Electrical documentation mapping circuits, harnesses, and connectors.' },
          ],
        },
        quiz: [
          {
            id: 'q-m1t4-1',
            question: 'Which category includes Assembly Instructions, Work Instructions, and SOPs?',
            options: ['User Documentation', 'Manufacturing Documentation', 'Spare Parts Documentation', 'Compliance Documentation'],
            correctIndex: 1,
            explanation: 'Manufacturing Documentation supports production teams with assembly instructions, work instructions, process sheets, and SOPs.',
          },
          {
            id: 'q-m1t4-2',
            question: 'Who is the primary user of an Illustrated Parts Catalogue (IPC)?',
            options: ['Parts, maintenance, and procurement teams ordering replacement components', 'Graphic marketing agencies', 'Payroll accountants', 'Civil zoning inspectors'],
            correctIndex: 0,
            explanation: 'IPCs and SPCs enable maintenance and parts teams to pinpoint and order exact replacement parts.',
          },
        ],
      }),
      makeTopic({
        id: 'mod-01-t5',
        code: 'MOD-01.5',
        title: 'Technical Publications and Their Purpose',
        shortIntro: 'How Installation, O&M, SPC/IPC, WDM, Service Manuals, and Work Instructions operate as a system.',
        learningObjective: 'Differentiate core technical publications by purpose, timing, and technical depth.',
        definition:
          'Technical Publications are the structured family of controlled manuals and visual packages that deliver task-specific instructions—ensuring safe commissioning, reliable operation, accurate part replacement, and compliant servicing.',
        explanation: [
          'While CAD files describe how a product is built, technical publications describe how humans interact with it safely. An Installation Manual focuses on mounting, alignment, and first-time setup; an Operation & Maintenance Manual governs routine usage and servicing; a Service Manual enables component-level overhaul.',
          'When text and visuals are engineered together—as demonstrated in real installation manuals—even complex tolerances like torque limits and flush seating can be verified in seconds.',
        ],
        keyConcepts: [
          { term: 'Task-Driven Purpose', detail: 'Every manual exists to enable a specific field or factory task without error.' },
          { term: 'Visual + Text Synergy', detail: 'Diagrams reduce ambiguity while tables and active verbs fix exact tolerances.' },
        ],
        terminology: [
          { term: 'Commissioning', detail: 'Initial installation, inspection, and verification before regular operation.' },
          { term: 'Quick Reference Guide (QRG)', detail: 'Condensed visual/step sheet kept at the point of operation.' },
        ],
        diagrams: [
          {
            id: 'mod01-uponor-ref',
            kind: 'uponor-blueprint',
            title: 'Case Reference: How a 4-Page Installation Manual Communicates',
            caption: 'Wall Seal PWP reference mapping identification, bore sizing, cutting safety, and torque checks.',
            intendedVisualNote: '4-panel technical blueprint diagram summarizing Pages 1–4 of the Wall Seal PWP manual.',
          },
        ],
        exampleTitle: 'Wall Seal PWP Installation Manual Architecture',
        exampleContext: 'Studies how an actual 4-page industrial seal manual achieves clarity across languages.',
        examplePoints: [
          'Page 1 uses assembly cutaway + variant callouts + X-marked prohibition to identify the right seal.',
          'Page 2 combines building context, pressure limits, and a d/di dimensional table.',
          'Page 3 sequences cutting prep with inline PPE triangles and pass/fail visual checks.',
          'Page 4 specifies 90° alignment, alternating bolt tightening, Mmax torque, and 0.5 h re-torque.',
        ],
        keyTakeaways: [
          'Each publication type targets a distinct phase from commissioning to overhaul.',
          'Combining crisp diagrams with structured tables eliminates guesswork across languages.',
        ],
        toolsOverview: 'Desktop publishing and structured authoring tools bind text, tables, and vector illustrations into controlled deliverables.',
        toolIds: ['adobe-indesign', 'arbortext-isodraw', 'acrobat-collaboration'],
        references: ['Wall Seal PWP 4-Page Reference Layout', 'Publication Deliverables Matrix'],
        ioFlow: {
          input: 'Engineering assembly + Dimensional table + Torque specs',
          process: 'Pair visual sequence panels with hazard icons and specification tables',
          output: 'Print & digital Installation Manual ready for field crews',
        },
        workflowSteps: [
          'Define publication scope and target user task.',
          'Align illustration views with procedural checkpoints.',
          'Verify tolerances, units, and warning placement.',
        ],
        useCases: [
          { industry: 'Building & Infrastructure', application: 'Multi-language visual installation sheets for pipe seals & fittings' },
          { industry: 'Heavy Engineering', application: 'Workshop Service Manuals paired with Quick Reference cab cards' },
        ],
        stage3: {
          mode: 'classify',
          title: 'Select the Right Publication for Each Field Scenario',
          instructions: 'Choose which publication solves each customer or technician need.',
          categories: [
            { id: 'im-qrg', label: 'Installation / QRG', description: 'First-time mounting, torque setup, or rapid operator checklist' },
            { id: 'spc-wdm', label: 'SPC / WDM', description: 'Identifying part numbers or tracing electrical connectors' },
            { id: 'sm', label: 'Service Manual', description: 'Deep workshop teardown, tolerance check, and overhaul' },
          ],
          items: [
            { id: 'tp1', label: 'Technician needs bolt torque limits and wall bore clearance while installing a pipe seal', correctCategoryId: 'im-qrg', explanation: 'Site preparation, bore dimensions, and initial torque belong in the Installation Manual.' },
            { id: 'tp2', label: 'Electrician needs to trace Pin 4 of Connector X12 to the hydraulic solenoid', correctCategoryId: 'spc-wdm', explanation: 'Connector pinouts and harness routing are documented in the Wiring Diagram Manual (WDM).' },
            { id: 'tp3', label: 'Workshop specialist must disassemble a hydraulic pump and measure bearing clearance', correctCategoryId: 'sm', explanation: 'Disassembly, inspection tolerances, and rebuild sequences belong in the Service Manual.' },
            { id: 'tp4', label: 'Depot clerk needs the exact part number for Item Balloon #14 washer', correctCategoryId: 'spc-wdm', explanation: 'Exploded figures with balloon numbers mapped to BOM part numbers belong in the SPC/IPC.' },
          ],
        },
        quiz: [
          {
            id: 'q-m1t5-1',
            question: 'Why does the Wall Seal PWP reference manual combine visual checkmarks (✓/✗) with dimensional tables (d, do, di)?',
            options: [
              'To replace engineering testing completely',
              'So installers globally verify seating alignment visually while pulling exact mm tolerances from the table',
              'To increase the manual length to 100 pages',
              'Because CAD viewers cannot display millimeters',
            ],
            correctIndex: 1,
            explanation: 'Visual pass/fail cues communicate alignment instantly across languages, while tables deliver exact dimensional tolerances.',
          },
        ],
      }),
      makeTopic({
        id: 'mod-01-t6',
        code: 'MOD-01.6',
        title: 'Roles of Technical Illustrators and Technical Authors',
        shortIntro: 'Two specialized disciplines collaborating on a shared engineering foundation.',
        learningObjective: 'Distinguish the daily deliverables, tools, and responsibilities of Technical Illustrators and Technical Authors.',
        definition:
          'Technical Illustrators transform 3D CAD assemblies and BOMs into accurate technical visuals, while Technical Authors transform engineering data into clear, structured, standards-compliant text and tables.',
        explanation: [
          'Modern technical publications depend on seamless teamwork between both roles. If an illustrator numbers a gasket as Balloon #4 in an exploded view, the technical author must reference Balloon #4 with the exact same part name in the installation procedure.',
          'While both share a foundation in engineering fundamentals, standards, safety, PLM, and AI productivity, each discipline masters distinct software and execution techniques.',
        ],
        keyConcepts: [
          { term: 'Technical Illustrator Focus', detail: 'CAD import, view selection, simplification, exploded assemblies, balloons, line weights, 3D publishing.' },
          { term: 'Technical Author Focus', detail: 'Audience analysis, active-voice STE steps, safety alerts, XML/DTP structuring, editorial QC.' },
          { term: 'Shared Terminology Sync', detail: 'Both roles align component names directly to the approved PLM BOM.' },
        ],
        terminology: [
          { term: 'Callout & Balloon', detail: 'Numbered marker and leader line linking a visual component to a parts list or text step.' },
          { term: 'STE (Simplified Technical English)', detail: 'Controlled vocabulary and grammar rule set used by Technical Authors.' },
        ],
        diagrams: [
          {
            id: 'mod01-roles-pipe',
            kind: 'techpubs-pipeline',
            title: 'Parallel Execution: Illustration + Authoring',
            caption: 'Both disciplines read the same CAD/BOM source and converge during Technical Review.',
            intendedVisualNote: 'Pipeline showing Illustrator and Author parallel branches converging at Technical Review.',
          },
        ],
        comparisonTable: {
          caption: 'Technical Illustrator vs. Technical Author Comparison',
          headers: ['Aspect', 'Technical Illustrator', 'Technical Author'],
          rows: [
            ['Primary Medium', 'Exploded views, isometric/sectional line art, 3D visuals', 'Structured procedures, STE text, safety blocks, tables'],
            ['Core Inputs', '3D CAD, STEP, IGES, Engineering Drawings, BOM', 'Engineering Specs, SME interviews, BOM, CAD viewers'],
            ['Core Tooling', 'Arbortext IsoDraw, Creo Illustrate, Composer, Illustrator', 'Word, InDesign, Arbortext Editor, Oxygen XML, Trados'],
            ['Primary QC Focus', 'Line weights, callout alignment, no missing parts, BOM sync', 'Technical accuracy, STE compliance, safety alert order, revisions'],
          ],
        },
        exampleTitle: 'Collaborating on a Gearbox Overhaul Chapter',
        exampleContext: 'Updating a service manual chapter requires parallel execution by both specialists.',
        examplePoints: [
          'Illustrator imports the gearbox STEP assembly into IsoDraw, creates an exploded shaft view, and places numbered balloons 1–12.',
          'Author inspects the same assembly in Creo View, writes step-by-step bearing puller warnings and torque specs referencing items 1–12.',
          'Both review the merged PDF together so balloon #7 ("Thrust Washer") matches the text verbatim.',
        ],
        keyTakeaways: [
          'Technical Illustration and Technical Authoring are distinct disciplines sharing one engineering truth.',
          'Consistent terminology and BOM numbering bind artwork and instructions together.',
        ],
        toolsOverview: 'Inspect how CAD visualization tools interface with authoring and DTP layout tools.',
        toolIds: ['arbortext-isodraw', 'cad-viewers', 'adobe-indesign', 'arbortext-editor'],
        references: ['Shared PLM BOM Baseline', 'Dual-Role Editorial & Visual Checklists'],
        ioFlow: {
          input: 'Single approved CAD + BOM package',
          process: 'Parallel SVG/CGM artwork creation + XML/DTP procedural writing',
          output: 'Unified illustrated technical publication',
        },
        workflowSteps: [
          'Sync part naming and item numbers from BOM.',
          'Produce clean vector views and STE procedures in parallel.',
          'Cross-check callouts against step references during review.',
        ],
        useCases: [
          { industry: 'Aerospace', application: 'S1000D Data Modules embedding CGM illustrations authored in parallel' },
          { industry: 'Automotive', application: 'Service manual removal/installation graphics paired with torque tables' },
        ],
        stage3: {
          mode: 'classify',
          title: 'Assign Tasks to Illustrator or Author',
          instructions: 'Route each project task to the primary discipline responsible.',
          categories: [
            { id: 'ti', label: 'Technical Illustrator', description: 'CAD-to-visual geometry, views, line weights, balloons & 3D scenes' },
            { id: 'ta', label: 'Technical Author', description: 'STE procedures, safety wording, XML structuring, translation & editorial QC' },
          ],
          items: [
            { id: 'r1', label: 'Simplify cosmetic fillets from a STEP valve assembly and build an exploded isometric view', correctCategoryId: 'ti', explanation: 'CAD simplification and exploded views are core Technical Illustrator responsibilities.' },
            { id: 'r2', label: 'Rewrite an ambiguous paragraph into active-voice STE steps with a pre-step WARNING', correctCategoryId: 'ta', explanation: 'Procedural writing, STE rules, and safety alerts belong to the Technical Author.' },
            { id: 'r3', label: 'Configure XML Data Modules in Arbortext Editor and verify revision history tables', correctCategoryId: 'ta', explanation: 'Structured XML authoring and document revision control are Technical Author tasks.' },
            { id: 'r4', label: 'Adjust leader lines, hidden/visible line weights, and numbered balloons in IsoDraw', correctCategoryId: 'ti', explanation: 'Vector line weights, leader lines, and callout placement are Technical Illustrator skills.' },
          ],
        },
        quiz: [
          {
            id: 'q-m1t6-1',
            question: 'Why must Technical Illustrators and Technical Authors coordinate on the BOM before publishing?',
            options: [
              'So balloon numbers and component terminology match identically between graphics and written steps',
              'So they can delete the BOM from PLM',
              'So illustrators write marketing copy',
              'To avoid performing technical reviews',
            ],
            correctIndex: 0,
            explanation: 'If visual callouts and text use different names or item numbers, field technicians cannot follow procedures accurately.',
          },
        ],
      }),
      makeTopic({
        id: 'mod-01-t7',
        code: 'MOD-01.7',
        title: 'Career Opportunities in Technical Publications',
        shortIntro: 'Long-term growth tracks, global client exposure, and modern digital technologies.',
        learningObjective: 'Map career progression ladders and emerging digital skills for both Technical Illustrators and Technical Authors.',
        definition:
          'Technical Publications offers stable, global career progression from Junior Illustrator or Technical Writer into Senior Specialist, Information Architect, Documentation Lead, and Project Manager roles.',
        explanation: [
          'Every engineered product—whether mechanical, electrical, medical, or software-driven—requires compliant documentation. Because global OEMs outsource and collaborate across North America, Europe, Japan, and India, trained specialists enjoy international career mobility.',
          'Professionals continually expand into emerging areas including Interactive Electronic Technical Manuals (IETM), HTML5 portals, 3D publishing, Augmented Reality (AR) maintenance guides, and AI-assisted authoring.',
        ],
        keyConcepts: [
          { term: 'Illustrator Ladder', detail: 'Junior Technical Illustrator -> Technical Illustrator -> Senior -> Illustration Lead -> Tech Pubs Specialist / Project Manager.' },
          { term: 'Author Ladder', detail: 'Technical Writer -> Senior Writer -> Information Architect / Content Strategist -> Documentation Manager.' },
          { term: 'Digital Modernization', detail: 'HTML5 docs, 3D exploded manuals, AR/VR service guidance, and AI productivity.' },
        ],
        terminology: [
          { term: 'IETM', detail: 'Interactive Electronic Technical Manual used in aerospace, rail, and defense.' },
          { term: 'Information Architect', detail: 'Senior author designing modular XML/CCMS content reuse strategies.' },
        ],
        diagrams: [
          {
            id: 'mod01-career-loop',
            kind: 'techpubs-pipeline',
            title: 'Career Growth & Emerging Digital Capabilities',
            caption: 'Foundational skills lead into specialized engineering domains and modern interactive publishing.',
            intendedVisualNote: 'Progression architecture showing Foundation -> Discipline Mastery -> Lead / Digital Publishing.',
          },
        ],
        comparisonTable: {
          caption: 'Career Progression & Skill Growth (Module 1 Source)',
          headers: ['Track', 'Entry to Mid Roles', 'Senior & Leadership Roles', 'High-Value Digital Skills'],
          rows: [
            ['Technical Illustrator', 'Junior Illustrator -> Technical Illustrator', 'Senior Illustrator -> Illustration Lead -> Project / Doc Manager', 'IsoDraw, Creo Illustrate, Composer, Cortona3D, 3D PDF, AR prep'],
            ['Technical Author', 'Junior Writer -> Technical Writer', 'Senior Writer -> Content Strategist / Information Architect -> Doc Manager', 'STE, Arbortext/Oxygen XML, S1000D, CCMS, HTML5, AI-assisted drafting'],
          ],
        },
        exampleTitle: 'Portfolio That Opens Industry Doors',
        exampleContext: 'Module 12 Capstone preparation aligns directly with industry hiring evaluations.',
        examplePoints: [
          'Illustrators showcase simplified isometric/exploded views, balloon callout sheets, and sectional views from STEP models.',
          'Authors showcase installation procedures, STE rewrites, BOM-verified parts tables, and safety alert blocks.',
        ],
        keyTakeaways: [
          'Both disciplines offer long-term job security across diverse global industries.',
          'Combining solid engineering fundamentals with modern tools (CAD, XML, 3D, AI) accelerates promotion.',
        ],
        toolsOverview: 'Building a portfolio requires fluency in core authoring/illustration tools plus collaboration and AI productivity habits.',
        toolIds: ['arbortext-isodraw', 'solidworks-composer', 'arbortext-editor', 'ai-productivity'],
        references: ['Capstone Portfolio Deliverables', 'Global OEM Tooling Requirements'],
        ioFlow: {
          input: 'Engineering training + CAD/XML practical exercises',
          process: 'Assemble verified Installation, Service, and SPC portfolio samples',
          output: 'Job-ready Technical Illustrator or Technical Author portfolio',
        },
        workflowSteps: [
          'Master foundation standards & engineering reading.',
          'Build discipline-specific tool proficiency.',
          'Complete verified capstone deliverables for review.',
        ],
        useCases: [
          { industry: 'Global Engineering Outsourcing', application: 'Serving automotive, aerospace, and renewable OEM programs worldwide' },
        ],
        stage3: {
          mode: 'sequence',
          title: 'Map the Career Progression Path',
          instructions: 'Arrange a typical Technical Publications career progression from entry level to strategic leadership.',
          items: [
            { id: 'cr1', label: 'Junior Technical Illustrator / Writer (Learn CAD/STE basics & execute guided tasks)', detail: 'Entry milestone' },
            { id: 'cr2', label: 'Technical Illustrator / Writer (Deliver full SPC, IM, O&M, and XML modules independently)', detail: 'Core practitioner' },
            { id: 'cr3', label: 'Senior Specialist / Information Architect (Lead quality reviews, standards & complex assemblies)', detail: 'Senior technical authority' },
            { id: 'cr4', label: 'Documentation / Project Manager (Manage global client programs, PLM workflows & teams)', detail: 'Leadership track' },
          ],
          correctOrder: ['cr1', 'cr2', 'cr3', 'cr4'],
          successFeedback: 'Career ladder mapped accurately! Continuous engineering learning unlocks senior and leadership tracks.',
        },
        quiz: [
          {
            id: 'q-m1t7-1',
            question: 'Which emerging technologies are expanding career opportunities in Technical Documentation?',
            options: [
              'HTML5 interactive manuals, 3D publishing, AR maintenance guides, and AI-assisted workflows',
              'Hand-typed mimeograph stencils only',
              'Eliminating safety standards completely',
              'Replacing all engineers with unverified chatbots',
            ],
            correctIndex: 0,
            explanation: 'Modern documentation combines interactive HTML5, 3D publishing, AR/VR, and human-verified AI workflows.',
          },
        ],
      }),
    ],
  },

  /* -------------------------------------------------------
     MOD-02: Technical Documentation Workflow and Lifecycle
  ------------------------------------------------------- */
  {
    id: 'mod-02',
    code: 'MOD-02',
    title: 'Technical Documentation Workflow and Lifecycle',
    category: 'foundation',
    pathScope: 'shared',
    shortDescription:
      'Trace how requirement collection, CAD/BOM data, authoring, illustration, review, publishing, and maintenance work end-to-end.',
    learningOutcomes: [
      'Sequence the complete 11-step Technical Documentation Lifecycle',
      'Identify engineering data sources (CAD, STEP, 2D drawings, BOM, SMEs)',
      'Diagnose and mitigate common project challenges such as ECOs and missing BOM data',
    ],
    estimatedMinutes: 40,
    status: 'available',
    visualKind: 'workflow',
    topics: [
      makeTopic({
        id: 'mod-02-t1',
        code: 'MOD-02.1',
        title: 'Technical Documentation Lifecycle',
        shortIntro: 'The structured 11-phase lifecycle from Requirement Collection through Publishing and Maintenance.',
        learningObjective: 'Trace every stage of the documentation lifecycle and explain why reviews and maintenance are mandatory.',
        definition:
          'The Technical Documentation Lifecycle is the controlled sequence of phases—Requirement Collection, Data Collection, Planning, Writing Content, Illustration Creation, Review, Customer Comments, Revision, Approval, Publishing, and Maintenance.',
        explanation: [
          'Professional documentation is never an ad-hoc writing sprint. Before typing a single word or exporting an illustration, teams confirm customer specifications, regulatory standards, delivery formats, and engineering data availability.',
          'After initial writing and illustration, internal quality review and customer comments drive structured revisions before formal approval, publishing, and ongoing lifecycle maintenance whenever engineering changes occur.',
        ],
        keyConcepts: [
          { term: 'Front-End Discovery', detail: 'Requirement Collection + Data Collection (CAD, BOM, Images) set scope and prevent rework.' },
          { term: 'Parallel Creation', detail: 'Writing Content and Illustration Creation execute against one shared plan.' },
          { term: 'Closed-Loop Governance', detail: 'Review -> Customer Comments -> Revision -> Approval guarantees compliance.' },
        ],
        terminology: [
          { term: 'Lifecycle Maintenance', detail: 'Updating released manuals when design changes (ECR/ECO) or field bulletins occur.' },
          { term: 'Customer Comments', detail: 'Client engineering/editorial feedback resolved prior to final sign-off.' },
        ],
        diagrams: [
          {
            id: 'mod02-lifecycle-diag',
            kind: 'doc-lifecycle',
            title: '11-Step Technical Documentation Lifecycle',
            caption: 'Controlled flow from Requirement Collection through Publishing and ongoing Maintenance.',
            intendedVisualNote: 'Vertical/stepped lifecycle flowchart matching Module 2 source specification.',
          },
        ],
        exampleTitle: 'Electric Vehicle Documentation Rollout',
        exampleContext: 'Preparing an EV Owner Manual and Charging Installation Guide across departments.',
        examplePoints: [
          'Requirements specify EU compliance languages and digital PDF + HTML5 outputs.',
          'CAD, WDM schematics, and BOM enter planning before authoring/illustration run in parallel.',
          'Engineering & safety reviews resolve battery isolation warnings prior to customer release.',
        ],
        keyTakeaways: [
          'Skipping planning or review leads to rework, missed safety warnings, and wrong part numbers.',
          'Lifecycle maintenance keeps manuals synchronized with live product revisions.',
        ],
        toolsOverview: 'Workflow steps span CAD viewers, illustration/authoring tools, PLM revision vaults, and PDF review suites.',
        toolIds: ['ccms-plm', 'acrobat-collaboration', 'cad-viewers'],
        references: ['Module 2 Lifecycle Flowchart', 'ISO 9001 Document Control'],
        ioFlow: {
          input: 'Customer SOW + Engineering Data Package',
          process: 'Plan -> Author & Illustrate -> Review -> Revise -> Approve',
          output: 'Released Publication maintained across product revisions',
        },
        workflowSteps: [
          'Collect requirements and engineering source data.',
          'Execute parallel authoring and technical illustration.',
          'Complete internal review, customer feedback, revision, approval, and publishing.',
        ],
        useCases: [
          { industry: 'Automotive', application: 'Full documentation suite rollout for new vehicle platforms' },
          { industry: 'Industrial Machinery', application: 'ISO 20607 compliant handover packages' },
        ],
        stage3: {
          mode: 'sequence',
          title: 'Order the Technical Documentation Lifecycle',
          instructions: 'Arrange the core lifecycle milestones in their exact operational order.',
          items: [
            { id: 'lc1', label: 'Requirement & Data Collection (CAD, BOM, Standards)', detail: 'Gather customer specs and engineering truth' },
            { id: 'lc2', label: 'Planning, Writing Content & Illustration Creation', detail: 'Develop structured text and technical visuals' },
            { id: 'lc3', label: 'Internal Review, Customer Comments & Revision', detail: 'Verify accuracy, resolve feedback, update baseline' },
            { id: 'lc4', label: 'Approval, Publishing & Ongoing Maintenance', detail: 'Sign off, release PDF/HTML5/XML, and track ECO updates' },
          ],
          correctOrder: ['lc1', 'lc2', 'lc3', 'lc4'],
          successFeedback: 'Lifecycle verified! Disciplined sequencing eliminates expensive late-stage rework.',
        },
        quiz: [
          {
            id: 'q-m2t1-1',
            question: 'Which phase directly follows Writing Content and Illustration Creation before Approval?',
            options: [
              'Publishing to end users immediately',
              'Review, Customer Comments, and Revision',
              'Scrapping the CAD models',
              'Skipping quality checks',
            ],
            correctIndex: 1,
            explanation: 'Content and illustrations must pass internal technical review, customer comments, and revision before approval and publishing.',
          },
        ],
      }),
      ...([
        ['mod-02-t2', 'MOD-02.2', 'Requirement Collection', 'Defining audience, manual types, standards, language localization, and output formats before creation begins.', ['ms-word', 'acrobat-collaboration']],
        ['mod-02-t3', 'MOD-02.3', 'Sources of Technical Information', 'Gathering truth from CAD models, STEP files, drawings, BOMs, SMEs, test reports, prototypes, and standards.', ['cad-viewers', 'ccms-plm']],
        ['mod-02-t4', 'MOD-02.4', 'CAD, STEP Files, Drawings, and BOM', 'How 3D geometry, neutral STEP exchanges, 2D dimension drawings, and structured BOMs feed both roles.', ['cad-systems', 'cad-viewers', 'arbortext-isodraw']],
        ['mod-02-t5', 'MOD-02.5', 'Planning and Content Development', 'Building table-of-contents architecture, illustration schedules, terminology glossaries, and milestone tracking.', ['ms-word', 'adobe-indesign', 'ccms-plm']],
        ['mod-02-t6', 'MOD-02.6', 'Illustration and Authoring Workflow', 'Synchronizing IsoDraw/Illustrator artwork production with Word/InDesign/XML procedural writing.', ['arbortext-isodraw', 'adobe-illustrator', 'arbortext-editor']],
        ['mod-02-t7', 'MOD-02.7', 'Review and Approval', 'Managing SME technical verification, editorial QC, annotated PDF comments, and formal sign-off.', ['acrobat-collaboration', 'ccms-plm']],
        ['mod-02-t8', 'MOD-02.8', 'Publishing and Maintenance', 'Exporting PDF, HTML5, or S1000D outputs, executing translations, and applying post-release ECO updates.', ['adobe-indesign', 'cat-translation', 'ccms-plm']],
        ['mod-02-t9', 'MOD-02.9', 'Common Documentation Challenges', 'Mitigating missing CAD models, incorrect BOMs, ECR/ECO churn, tight schedules, and translation errors.', ['ccms-plm', 'cad-viewers', 'cat-translation']],
      ] as const).map(([id, code, title, shortIntro, toolIds]) =>
        makeTopic({
          id,
          code,
          title,
          shortIntro,
          learningObjective: `Apply structured industry practices for ${title.toLowerCase()} across documentation projects.`,
          definition: `${title}: ${shortIntro}`,
          explanation: [
            `Within the Technical Documentation Lifecycle, ${title} ensures both Technical Authors and Technical Illustrators operate from verified engineering sources rather than assumptions.`,
            `Consistent checklists, early SME engagement, and PLM revision tracking prevent schedule delays and downstream translation or field-service errors.`,
          ],
          keyConcepts: [
            { term: 'Single Source Alignment', detail: 'Always confirm engineering data revision levels in PLM before drafting or illustrating.' },
            { term: 'Cross-Role Handoff', detail: 'Authors and illustrators share milestone checklists so text references and graphic callouts stay synchronized.' },
          ],
          terminology: [
            { term: 'ECR / ECO', detail: 'Engineering Change Request and approved Engineering Change Order impacting live docs.' },
            { term: 'Revision Control', detail: 'Controlled tracking of draft, review, approved, and superseded document states.' },
          ],
          diagrams: [
            {
              id: `${id}-diag`,
              kind: 'doc-lifecycle',
              title: `${title} in the Documentation Pipeline`,
              caption: `Role of ${title} inside the controlled 11-phase workflow.`,
              intendedVisualNote: 'Highlighted phase inside the end-to-end documentation lifecycle diagram.',
            },
          ],
          exampleTitle: `Applying ${title} on an Industrial Pump Program`,
          exampleContext: 'A multi-language pump manual requires strict synchronization between R&D engineering and documentation.',
          examplePoints: [
            'Verify latest STEP assembly and BOM revision before opening illustration files.',
            'Log open engineering questions clearly for SME review rather than guessing tolerances.',
            'Track review sign-offs and revision numbers prior to multi-language release.',
          ],
          keyTakeaways: [
            `${title} prevents downstream rework, missing parts, and schedule slippage.`,
            'Verify all source inputs against approved engineering baselines.',
          ],
          toolsOverview: `Core software supporting ${title.toLowerCase()} in production documentation teams.`,
          toolIds: [...toolIds],
          references: ['Module 2 Lifecycle Guide', 'ISO 9001 Quality Process', 'Project BOM & CAD Baseline'],
          ioFlow: {
            input: 'Verified project scope + Engineering baseline files',
            process: `Execute ${title.toLowerCase()} checks and team coordination`,
            output: 'Audit-ready milestone output ready for next lifecycle gate',
          },
          workflowSteps: [
            'Verify source baseline and revision status.',
            'Execute role-specific deliverables and cross-check consistency.',
            'Record review verification in PLM/project tracker.',
          ],
          useCases: [
            { industry: 'Automotive & Heavy Engineering', application: `Coordinating ${title.toLowerCase()} across global OEM product launches` },
          ],
          stage3: {
            mode: 'audit',
            title: `${title} — Readiness Audit`,
            instructions: `Inspect this workflow log for ${title} and identify process gaps that would cause downstream errors.`,
            artifactTitle: `Workflow Audit: ${title}`,
            artifactLines: [
              {
                id: `${id}-a1`,
                label: 'Checkpoint 1',
                content: 'Confirmed customer manual format (PDF + HTML5), target languages, and safety standards in kickoff.',
                hasIssue: false,
                fixSuggestion: 'Compliant early requirement verification.',
              },
              {
                id: `${id}-a2`,
                label: 'Checkpoint 2',
                content: 'Illustrator started final exploded artwork using an unapproved draft CAD email attachment from 4 months ago.',
                hasIssue: true,
                issueType: 'Uncontrolled Source Data',
                fixSuggestion: 'Pull only the latest released CAD/STEP and BOM baseline from PLM/CCMS.',
              },
              {
                id: `${id}-a3`,
                label: 'Checkpoint 3',
                content: 'Skipped SME technical review to publish two days early without checking BOM part updates.',
                hasIssue: true,
                issueType: 'Bypassed Quality Gate',
                fixSuggestion: 'Complete SME review, customer comment resolution, and BOM parity check before approval.',
              },
            ],
          },
          quiz: [
            {
              id: `q-${id}-1`,
              question: `What is the primary risk when ${title.toLowerCase()} is handled with outdated or unverified CAD/BOM files?`,
              options: [
                'Illustrations and text fail to match the shipped product, causing field errors and rework',
                'The PDF file size automatically becomes zero',
                'Translations become unnecessary',
                'Safety standards cease to apply',
              ],
              correctIndex: 0,
              explanation: 'Working from unverified or outdated engineering sources breaks accuracy between manuals, spare parts, and physical products.',
            },
          ],
        })
      ),
    ],
  },

  /* -------------------------------------------------------
     MOD-03: Industry Standards
  ------------------------------------------------------- */
  {
    id: 'mod-03',
    code: 'MOD-03',
    title: 'Industry Standards',
    category: 'foundation',
    pathScope: 'shared',
    shortDescription:
      'Master ISO 9001, ISO 20607, IEC/IEEE 82079-1, ASD S1000D, ATA iSpec 2200, STE, safety messages, and document control.',
    learningOutcomes: [
      'Explain why international standards ensure safety, consistency, and translation readiness',
      'Match ISO 9001, ISO 20607, IEC/IEEE 82079-1, S1000D, ATA iSpec 2200, and STE to industries',
      'Apply standardized safety alert levels, document control metadata, and change histories',
    ],
    estimatedMinutes: 45,
    status: 'available',
    visualKind: 'standards',
    topics: ([
      ['mod-03-t1', 'MOD-03.1', 'What Are Industry Standards?', 'Internationally recognized frameworks governing how documentation is written, structured, reviewed, and controlled.', ['ms-word', 'acrobat-collaboration'], 'ste-comparison'],
      ['mod-03-t2', 'MOD-03.2', 'Importance of Standards', 'Achieving global uniformity, faster translation, reduced errors, legal compliance, and audit readiness.', ['ms-word', 'cat-translation'], 'ste-comparison'],
      ['mod-03-t3', 'MOD-03.3', 'ISO 9001:2015', 'Quality Management System requirements for document control, version tracking, review, approval, and audits.', ['ccms-plm', 'acrobat-collaboration'], 'plm-change-flow'],
      ['mod-03-t4', 'MOD-03.4', 'ISO 20607', 'Safety of Machinery — Instruction Handbook rules for installation, operation, maintenance, hazards, and disposal.', ['ms-word', 'adobe-indesign'], 'safety-hierarchy'],
      ['mod-03-t5', 'MOD-03.5', 'IEC/IEEE 82079-1', 'International principles for preparing clear, complete, user-centered Instructions for Use across lifecycles.', ['ms-word', 'adobe-indesign'], 'manual-anatomy'],
      ['mod-03-t6', 'MOD-03.6', 'ASD S1000D', 'XML-based Data Module specification powering Aerospace, Defence, Naval, and Rail IETMs via a CSDB.', ['arbortext-editor', 'oxygen-xml', 'cortona3d'], 'techpubs-pipeline'],
      ['mod-03-t7', 'MOD-03.7', 'ATA iSpec 2200', 'Commercial aviation specification governing AMM, IPC, WDM, SRM, and fault isolation manuals.', ['arbortext-editor', 'arbortext-isodraw'], 'manual-anatomy'],
      ['mod-03-t8', 'MOD-03.8', 'Simplified Technical English (STE)', 'Controlled language enforcing short sentences, active voice, approved terms, and one-word-one-meaning clarity.', ['ms-word', 'arbortext-editor', 'cat-translation'], 'ste-comparison'],
      ['mod-03-t9', 'MOD-03.9', 'Documentation Quality Requirements', 'Eight measurable pillars: Accurate, Complete, Clear, Consistent, User-Focused, Safe, Up-to-Date, Well-Organized.', ['acrobat-collaboration', 'ai-productivity'], 'manual-anatomy'],
      ['mod-03-t10', 'MOD-03.10', 'Safety Messages', 'Standardized DANGER, WARNING, CAUTION, and NOTICE alert levels separating injury severity from equipment notices.', ['adobe-illustrator', 'ms-word'], 'safety-hierarchy'],
      ['mod-03-t11', 'MOD-03.11', 'Document Control', 'Mandatory metadata fields: Document Number, Revision, Version, Author, Reviewer, Approver, and Release Date.', ['ccms-plm', 'acrobat-collaboration'], 'plm-change-flow'],
      ['mod-03-t12', 'MOD-03.12', 'Change Management', 'Maintaining revision history logs whenever product designs, parts, drawings, or safety rules evolve.', ['ccms-plm', 'acrobat-collaboration'], 'plm-change-flow'],
    ] as const).map(([id, code, title, shortIntro, toolIds, diagKind]) =>
      makeTopic({
        id,
        code,
        title,
        shortIntro,
        learningObjective: `Explain and apply ${title} requirements inside engineering documentation deliverables.`,
        definition: `${title}: ${shortIntro}`,
        explanation: [
          `Without recognized industry standards, every author and illustrator invents conflicting terminology, safety colors, and layouts—creating confusion for field technicians and costly translation errors.`,
          `Applying ${title} creates predictable, legally defensible publications tailored to sectors such as Industrial Hydraulic Pumps (ISO 9001 + ISO 20607 + IEC 82079-1 + STE) or Commercial Aircraft (ATA iSpec 2200 / ASD S1000D).`,
        ],
        keyConcepts: [
          { term: 'Uniformity & Compliance', detail: 'Ensures global customers and regulators receive consistent structure and safety language.' },
          { term: 'Audit Traceability', detail: 'Document numbers, approvals, and revision logs prove controlled updates under ISO 9001.' },
        ],
        terminology: [
          { term: 'Data Module (S1000D)', detail: 'Self-contained XML information unit reusable across multiple publications.' },
          { term: 'One Word = One Meaning', detail: 'Core STE rule preventing synonyms from introducing translation or operational ambiguity.' },
        ],
        diagrams: [
          {
            id: `${id}-diag`,
            kind: diagKind,
            title: `${title} Architecture & Application`,
            caption: `Visual reference illustrating ${title} principles in technical publications.`,
            intendedVisualNote: `Technical diagram depicting ${title} structure and compliance relationships.`,
          },
        ],
        comparisonTable: {
          caption: 'Major Documentation Standards & Where They Apply',
          headers: ['Standard', 'Primary Focus', 'Typical Industries'],
          rows: [
            ['ISO 9001:2015', 'Quality Management & Document Control', 'All Manufacturing & Engineering'],
            ['ISO 20607', 'Safety of Machinery Instruction Handbooks', 'CNC, Packaging, Heavy Machinery'],
            ['IEC/IEEE 82079-1', 'User-Centered Instructions for Use', 'Industrial, Medical, Consumer Products'],
            ['ASD S1000D', 'Modular XML Technical Publications (IETM)', 'Aerospace, Defence, Naval, Rail'],
            ['ATA iSpec 2200', 'Commercial Aviation Maintenance Manuals', 'Commercial Airlines & MRO'],
            ['ASD-STE100 (STE)', 'Controlled English Vocabulary & Grammar', 'Aerospace & Global Engineering Manuals'],
          ],
        },
        exampleTitle: 'Industrial Hydraulic Pump Compliance Stack',
        exampleContext: 'An industrial pump handbook combines multiple complementary standards simultaneously.',
        examplePoints: [
          'ISO 9001 governs revision numbers, approvers, and record retention.',
          'ISO 20607 & IEC/IEEE 82079-1 govern safety hazards, installation, and disposal.',
          'STE simplifies maintenance sentences for error-free multilingual translation.',
        ],
        keyTakeaways: [
          'Standards protect safety, legal compliance, and cross-team consistency.',
          'Different sectors select specific specifications (e.g. S1000D/ATA for Aerospace, ISO 20607 for Machinery).',
        ],
        toolsOverview: `Industry tools used to author, validate, control, and translate content compliant with ${title}.`,
        toolIds: [...toolIds],
        references: ['ISO 9001 / ISO 20607 / IEC 82079-1 Matrix', 'ASD S1000D & STE100 Guidelines'],
        ioFlow: {
          input: 'Draft technical instructions + Company Style Guide',
          process: `Validate compliance against ${title} rules and metadata checklists`,
          output: 'Audit-ready, standardized technical document',
        },
        workflowSteps: [
          'Confirm contractually required standards at project kickoff.',
          'Apply template rules, controlled vocabulary, and safety alert words.',
          'Log document number, revision, and approver before release.',
        ],
        useCases: [
          { industry: 'Aerospace & Rail', application: 'Modular XML publishing with S1000D Data Modules and STE' },
          { industry: 'Industrial Machinery', application: 'CE-ready ISO 20607 instruction handbooks' },
        ],
        stage3:
          id === 'mod-03-t8'
            ? {
                mode: 'rewrite',
                title: 'Convert Non-STE Sentences into Simplified Technical English',
                instructions: 'Select the rewrite that obeys STE rules (short sentence, active voice, approved vocabulary, clear action).',
                prompts: [
                  {
                    id: 'ste-p1',
                    contextLabel: 'Pre-Operation Check',
                    flawedText: 'Prior to commencing operation, it is recommended that the operator verify whether all fastening devices have been securely tightened.',
                    flawReason: 'Wordy nominalizations ("commencing operation"), passive voice, and non-approved filler.',
                    options: [
                      {
                        id: 'opt-a',
                        text: 'Before you operate the machine, make sure that all bolts are tight.',
                        isCorrect: true,
                        feedback: 'Correct STE! Uses direct imperative/active language, concrete noun ("bolts"), and short structure.',
                      },
                      {
                        id: 'opt-b',
                        text: 'The bolts ought to be checked thoroughly by whoever is running the apparatus prior to startup.',
                        isCorrect: false,
                        feedback: 'Still passive voice ("ought to be checked") and vague noun ("apparatus").',
                      },
                    ],
                  },
                ],
              }
            : {
                mode: 'classify',
                title: `Match ${title} Rules to Real Scenarios`,
                instructions: 'Assign each scenario to the governing industry standard or control concept.',
                categories: [
                  { id: 'machinery', label: 'ISO 20607 / IEC 82079-1', description: 'Machinery safety & clear instructions for use' },
                  { id: 'xml-aero', label: 'S1000D / ATA iSpec 2200', description: 'Aerospace XML Data Modules & aviation manuals' },
                  { id: 'qms-ctrl', label: 'ISO 9001 / Document Control', description: 'Revision history, approval metadata & audits' },
                ],
                items: [
                  { id: 's1', label: 'Tracking Rev.03, Author, QA Approver, and Release Date on a manual cover', correctCategoryId: 'qms-ctrl', explanation: 'Document control and traceable revision histories fulfill ISO 9001:2015 QMS rules.' },
                  { id: 's2', label: 'Authoring modular XML Data Modules for a commercial/defence aircraft fleet', correctCategoryId: 'xml-aero', explanation: 'ASD S1000D and ATA iSpec 2200 govern modular aviation/defence manuals.' },
                  { id: 's3', label: 'Structuring safe CNC machine installation, hazards, and disposal warnings', correctCategoryId: 'machinery', explanation: 'ISO 20607 and IEC/IEEE 82079-1 govern machinery instruction handbooks and user safety.' },
                ],
              },
        quiz: [
          {
            id: `q-${id}-1`,
            question:
              id === 'mod-03-t10'
                ? 'Which safety alert word indicates an immediate hazard that WILL result in death or serious injury?'
                : id === 'mod-03-t6'
                ? 'Which international specification manages technical publications as reusable XML Data Modules in Aerospace & Defence?'
                : `Which benefit directly comes from following ${title}?`,
            options:
              id === 'mod-03-t10'
                ? ['NOTICE', 'CAUTION', 'DANGER', 'TIP']
                : id === 'mod-03-t6'
                ? ['ASD S1000D', 'OSHA Poster Rules', 'JPEG Compression', 'Spreadsheet Macros']
                : [
                    'Consistent, accurate, compliant, and translation-ready technical documentation',
                    'Every author uses different personal terminology',
                    'Removal of revision numbers',
                    'Skipping technical review',
                  ],
            correctIndex: id === 'mod-03-t10' ? 2 : 0,
            explanation:
              id === 'mod-03-t10'
                ? 'DANGER is reserved for immediate hazards that WILL result in death or serious injury (WARNING = could result; CAUTION = minor/moderate injury).'
                : `Applying ${title} ensures uniform, verifiable, high-quality publications across teams and markets.`,
          },
        ],
      })
    ),
  },

  /* -------------------------------------------------------
     MOD-04: Engineering Fundamentals
  ------------------------------------------------------- */
  {
    id: 'mod-04',
    code: 'MOD-04',
    title: 'Engineering Fundamentals',
    category: 'foundation',
    pathScope: 'shared',
    shortDescription:
      'Build practical fluency in mechanical parts, fasteners, bearings, gears, hydraulics, pneumatics, drawings, BOMs, and SI units.',
    learningOutcomes: [
      'Identify common mechanical, electrical, hydraulic, and pneumatic components accurately',
      'Read engineering drawings, tolerances, units (Nm, bar, Ø), and Bills of Materials (BOM)',
      'Communicate confidently with Design, Manufacturing, and Service SMEs',
    ],
    estimatedMinutes: 50,
    status: 'available',
    visualKind: 'engineering',
    topics: ([
      ['mod-04-t1', 'MOD-04.1', 'Engineering Fundamentals', 'Why documentation professionals need core engineering literacy without needing to design products.', ['cad-viewers', 'ms-word'], 'bom-structure'],
      ['mod-04-t2', 'MOD-04.2', 'Mechanical Engineering Concepts', 'Identifying shafts, keys, seals, O-rings, springs, couplings, bushings, and housings.', ['cad-viewers', 'arbortext-isodraw'], 'illustration-views'],
      ['mod-04-t3', 'MOD-04.3', 'Types of Fasteners', 'Bolts, screws, nuts, washers, rivets, and locating pins—and how to specify them accurately.', ['cad-viewers', 'arbortext-isodraw'], 'bom-structure'],
      ['mod-04-t4', 'MOD-04.4', 'Bearings and Gears', 'Ball, roller, needle, taper, and thrust bearings alongside spur, helical, bevel, worm, and rack-and-pinion gears.', ['cad-viewers', 'creo-illustrate'], 'illustration-views'],
      ['mod-04-t5', 'MOD-04.5', 'Power Transmission Systems', 'Tracing rotational energy across Electric Motor -> Coupling -> Gearbox -> Pump drivetrains.', ['cad-viewers', 'solidworks-composer'], 'techpubs-pipeline'],
      ['mod-04-t6', 'MOD-04.6', 'Basic Electrical Engineering', 'Voltage (V), Current (A), Resistance (Ω), AC/DC, earthing, relays, fuses, contactors, sensors, and harnesses.', ['adobe-illustrator', 'cad-viewers'], 'balloons-linetypes'],
      ['mod-04-t7', 'MOD-04.7', 'Hydraulic Systems', 'Pressurized fluid force via hydraulic pumps, cylinders, directional valves, reservoirs, hoses, and filters.', ['adobe-illustrator', 'cad-viewers'], 'techpubs-pipeline'],
      ['mod-04-t8', 'MOD-04.8', 'Pneumatic Systems', 'Compressed air systems: compressors, FRL filters/regulators, solenoid valves, air hoses, and cylinders.', ['adobe-illustrator', 'cad-viewers'], 'techpubs-pipeline'],
      ['mod-04-t9', 'MOD-04.9', 'Manufacturing Processes', 'Casting, forging, machining, welding, sheet-metal fabrication, injection moulding, and 3D printing.', ['cad-systems', 'ms-word'], 'illustration-views'],
      ['mod-04-t10', 'MOD-04.10', 'Engineering Drawings', 'Reading orthographic projections, section/detail views, title blocks, dimensions, tolerances, and notes.', ['cad-viewers', 'cad-systems'], 'illustration-views'],
      ['mod-04-t11', 'MOD-04.11', 'Bill of Materials (BOM)', 'Interpreting Item #, Part Number, Description, Material, Quantity, and parent-child subassembly levels.', ['ccms-plm', 'cad-viewers', 'arbortext-isodraw'], 'bom-structure'],
      ['mod-04-t12', 'MOD-04.12', 'Engineering Units and Symbols', 'Exact use of mm, kg, N, Nm, bar/MPa/psi, °C, V, A, kW, Ø diameter, R radius, ± tolerances, and ground symbols.', ['ms-word', 'adobe-indesign'], 'bom-structure'],
      ['mod-04-t13', 'MOD-04.13', 'Engineering Terminology', 'Using approved terms: assembly, subassembly, clearance, torque, calibration, commissioning, decommissioning.', ['ms-word', 'cat-translation'], 'ste-comparison'],
    ] as const).map(([id, code, title, shortIntro, toolIds, diagKind]) =>
      makeTopic({
        id,
        code,
        title,
        shortIntro,
        learningObjective: `Interpret ${title.toLowerCase()} from engineering inputs and document them with exact terminology and units.`,
        definition: `${title}: ${shortIntro}`,
        explanation: [
          `Technical illustrators and authors do not replace design engineers, yet engineering literacy is essential. Without knowing the difference between a thrust bearing and a ball bearing—or between hydraulic oil pressure (bar) and fastener torque (Nm)—manuals quickly accumulate dangerous errors.`,
          `In real assemblies such as an industrial centrifugal water pump, engineering knowledge links the CAD model, BOM quantities, shaft/seal arrangement, and electrical motor wiring into clear maintenance and spare-parts documentation.`,
        ],
        keyConcepts: [
          { term: 'Component Function First', detail: 'Understand what each component does before writing or exploding it.' },
          { term: 'BOM-to-Visual Parity', detail: 'Every item balloon and quantity in a manual must match the approved BOM.' },
        ],
        terminology: [
          { term: 'Torque (Nm)', detail: 'Rotational tightening force specified for bolts (e.g., Mmax = 5 Nm for M6).' },
          { term: 'Clearance & Tolerance (±)', detail: 'Permissible dimensional variation and operating gap between mating parts.' },
        ],
        diagrams: [
          {
            id: `${id}-diag`,
            kind: diagKind,
            title: `${title} Engineering Reference`,
            caption: `Visual engineering breakdown for ${title}.`,
            intendedVisualNote: `Technical diagram depicting ${title} structure and standard symbols.`,
          },
        ],
        comparisonTable: {
          caption: 'Essential Engineering Units & Symbols Reference',
          headers: ['Quantity / Symbol', 'Standard Unit / Meaning', 'Manual Application'],
          rows: [
            ['Torque (M)', 'Nm (Newton-meter)', 'Fastener tightening specs in Installation & Service Manuals'],
            ['Pressure (p)', 'bar, MPa, psi', 'Hydraulic, pneumatic, and waterproof seal ratings (e.g., 0.5 bar)'],
            ['Diameter (Ø) / Tolerance (±)', 'mm', 'Pipe outer diameter d, core bore di, bearing fits'],
            ['Electrical (V / A / kW)', 'Volt, Ampere, Kilowatt', 'Motor nameplates, fuses, and Wiring Diagram Manuals'],
          ],
        },
        exampleTitle: 'Industrial Water Pump Engineering Study',
        exampleContext: 'Documenting a motor-driven pump assembly requires combining mechanical, hydraulic, and electrical knowledge.',
        examplePoints: [
          'Verify shaft bearings, mechanical seal orientation, and impeller clearances on drawings.',
          'Check BOM item numbers for M8 housing bolts (Qty 8) and washers (Qty 8).',
          'Document motor voltage/grounding in the electrical connection section.',
        ],
        keyTakeaways: [
          'Engineering fundamentals protect technical accuracy across illustrations and written steps.',
          'Always preserve customer-specified units and ISO symbols without informal rounding.',
        ],
        toolsOverview: 'Inspect assemblies, section cuts, tolerances, and parent-child BOM hierarchies before authoring.',
        toolIds: [...toolIds],
        references: ['Engineering Drawings & Title Blocks', 'Master Bill of Materials (BOM)', 'SI / ISO Unit Standards'],
        ioFlow: {
          input: 'CAD Assembly + 2D Drawing + BOM Table',
          process: 'Verify part identities, quantities, units, and operating principles',
          output: 'Technically verified BOM callouts and engineering procedure specs',
        },
        workflowSteps: [
          'Open CAD viewer and inspect subassembly hierarchy.',
          'Cross-check part numbers and quantities against BOM.',
          'Record exact engineering units, symbols, and tolerances.',
        ],
        useCases: [
          { industry: 'Heavy Engineering', application: 'Hydraulic cylinder seal kits, torque tables, and pump overhauls' },
          { industry: 'Automotive & EV', application: 'Gearbox power transmission diagrams and wiring harness manuals' },
        ],
        stage3:
          id === 'mod-04-t11' || id === 'mod-04-t1'
            ? {
                mode: 'audit',
                title: 'Bill of Materials (BOM) Verification Lab',
                instructions: 'Compare the assembly notes against the BOM table below and flag any mismatched part numbers, missing washers, or quantity errors.',
                artifactTitle: 'Pump Flange Subassembly — BOM Cross-Check',
                artifactLines: [
                  { id: 'bom-1', label: 'Item 01', content: 'Part #123456 | Hex Bolt M8 x 20 | Qty: 8 (matches 8 flange holes on CAD)', hasIssue: false, fixSuggestion: 'Verified against CAD assembly.' },
                  { id: 'bom-2', label: 'Item 02', content: 'Part #654321 | Flat Washer M8 | Qty: 4 (flange assembly requires 1 washer under each of the 8 bolts)', hasIssue: true, issueType: 'Quantity Mismatch (4 vs. 8)', fixSuggestion: 'Raise discrepancy with Design SME: Qty should be 8 to match 8x M8 bolts.' },
                  { id: 'bom-3', label: 'Item 03', content: 'Part #789456 | Cast Pump Housing | Qty: 1 | Material: Cast Iron', hasIssue: false, fixSuggestion: 'Verified.' },
                ],
              }
            : {
                mode: 'classify',
                title: 'Classify Engineering Systems & Components',
                instructions: 'Group each engineering component into Mechanical Power, Fluid Power (Hydraulic/Pneumatic), or Electrical.',
                categories: [
                  { id: 'mech', label: 'Mechanical & Fasteners', description: 'Transmitting motion, supporting loads, and joining parts' },
                  { id: 'fluid', label: 'Hydraulic & Pneumatic', description: 'Pressurized oil or compressed air actuation' },
                  { id: 'elec', label: 'Electrical & Controls', description: 'Power supply, circuit protection, and sensing' },
                ],
                items: [
                  { id: 'ef1', label: 'Taper Roller Bearing & Helical Gear', correctCategoryId: 'mech', explanation: 'Bearings support rotating shafts and gears transmit torque mechanically.' },
                  { id: 'ef2', label: 'Directional Solenoid Valve & Pressurized Cylinder', correctCategoryId: 'fluid', explanation: 'Valves and cylinders regulate hydraulic fluid or compressed air actuation.' },
                  { id: 'ef3', label: 'Circuit Breaker, Relay & Terminal Block', correctCategoryId: 'elec', explanation: 'Electrical protection and interconnection devices documented in WDMs.' },
                ],
              },
        quiz: [
          {
            id: `q-${id}-1`,
            question: 'What is the fundamental difference between a Hydraulic system and a Pneumatic system?',
            options: [
              'Hydraulics use pressurized liquid (fluid) for high force, while pneumatics use compressed air',
              'Hydraulics run only on AC voltage while pneumatics use DC batteries',
              'Pneumatics cannot use valves or hoses',
              'They are identical terms for gearboxes',
            ],
            correctIndex: 0,
            explanation: 'Hydraulic systems transmit high force via pressurized fluid, whereas pneumatic systems use compressed air.',
          },
          {
            id: `q-${id}-2`,
            question: 'Which engineering symbol denotes Diameter on drawings and dimensional tables?',
            options: ['R', 'Ø', 'Nm', 'Ω'],
            correctIndex: 1,
            explanation: 'Ø indicates Diameter, R indicates Radius, Nm indicates Torque, and Ω indicates Electrical Resistance.',
          },
        ],
      })
    ),
  },

  /* -------------------------------------------------------
     MOD-05: Safety Measures in Technical Documentation
  ------------------------------------------------------- */
  {
    id: 'mod-05',
    code: 'MOD-05',
    title: 'Safety Measures in Technical Documentation',
    category: 'foundation',
    pathScope: 'shared',
    shortDescription:
      'Communicate hazards, risk assessments, DANGER/WARNING/CAUTION/NOTICE alerts, PPE, LOTO, and emergency procedures.',
    learningOutcomes: [
      'Classify hazards (mechanical, electrical, hydraulic, thermal, chemical, ergonomic)',
      'Select exact safety alert words (DANGER, WARNING, CAUTION, NOTICE) and ISO/ANSI symbols',
      'Position warnings ahead of hazardous steps and document Lockout/Tagout (LOTO) sequences',
    ],
    estimatedMinutes: 40,
    status: 'available',
    visualKind: 'safety',
    topics: ([
      ['mod-05-t1', 'MOD-05.1', 'Safety in Technical Documentation', 'Communicating hazards, preventive measures, and emergency actions across product lifecycles.'],
      ['mod-05-t2', 'MOD-05.2', 'Types of Hazards', 'Recognizing mechanical, electrical, thermal, chemical, hydraulic, pneumatic, fire, noise, radiation, and ergonomic risks.'],
      ['mod-05-t3', 'MOD-05.3', 'Risk Assessment', 'Evaluating who may be affected, hazard severity, likelihood, and preventive engineering/procedural controls.'],
      ['mod-05-t4', 'MOD-05.4', 'Safety Alert Levels', 'Distinguishing DANGER (will cause death/serious injury), WARNING (could), CAUTION (minor injury), and NOTICE (equipment damage).'],
      ['mod-05-t5', 'MOD-05.5', 'Personal Protective Equipment (PPE)', 'Specifying safety glasses, insulated gloves, helmets, ear protection, dust masks, and steel-toe shoes per task.'],
      ['mod-05-t6', 'MOD-05.6', 'Lockout/Tagout (LOTO)', 'Zero-energy isolation sequence: switch OFF, disconnect power, lock, tag, verify zero energy before maintenance.'],
      ['mod-05-t7', 'MOD-05.7', 'Writing Safety Instructions', 'Three-part warning structure: identify hazard, state consequence, explain avoidance—placed BEFORE the step.'],
      ['mod-05-t8', 'MOD-05.8', 'Emergency Procedures', 'Structuring emergency shutdowns, fire/spill response, first aid, and emergency contact blocks.'],
      ['mod-05-t9', 'MOD-05.9', 'Safe Work Practices', 'Mandatory operator habits: read manual, never bypass interlocks, inspect hoses/cables, use approved tools.'],
      ['mod-05-t10', 'MOD-05.10', 'Safety Information in Technical Manuals', 'Compliance alignment with ISO 20607, ISO 12100, IEC/IEEE 82079-1, ANSI Z535, and OSHA.'],
    ] as const).map(([id, code, title, shortIntro]) =>
      makeTopic({
        id,
        code,
        title,
        shortIntro,
        learningObjective: `Apply ${title.toLowerCase()} standards so technicians and operators avoid injury and equipment damage.`,
        definition: `${title}: ${shortIntro}`,
        explanation: [
          'Safety communication is the highest-priority element in any technical publication. Placing a warning after a dangerous action—or writing vague advice like "Be careful"—fails both users and ISO/ANSI safety standards.',
          'Effective manuals combine internationally recognized graphical symbols (such as PPE icons on cutting or high-pressure steps) with crisp, direct alert text identifying the hazard, consequence, and exact preventive measure.',
        ],
        keyConcepts: [
          { term: 'Pre-Step Placement', detail: 'Every warning MUST appear immediately BEFORE the hazardous procedural step.' },
          { term: 'Three-Part Message Structure', detail: '1) Hazard + 2) Consequence + 3) How to avoid it.' },
        ],
        terminology: [
          { term: 'LOTO (Lockout/Tagout)', detail: 'Physical lock and warning tag preventing accidental re-energization during servicing.' },
          { term: 'ANSI Z535 / ISO 12100', detail: 'Core standards governing hazard colors, alert words, labels, and machinery risk reduction.' },
        ],
        diagrams: [
          {
            id: `${id}-diag`,
            kind: 'safety-hierarchy',
            title: 'Safety Alert Hierarchy & Hazard Communication',
            caption: 'Standardized severity tiers from DANGER down to NOTICE plus PPE & LOTO rules.',
            intendedVisualNote: '4-level color-coded ANSI/ISO safety alert reference table & LOTO flow.',
          },
        ],
        comparisonTable: {
          caption: 'Standardized Safety Alert Levels',
          headers: ['Signal Word', 'Hazard Severity', 'Example'],
          rows: [
            ['DANGER', 'Immediate hazard — WILL result in death or serious injury', 'DANGER: Disconnect high-voltage supply before opening panel.'],
            ['WARNING', 'Potential hazard — COULD result in death or serious injury', 'WARNING: Release hydraulic pressure before disconnecting any hose.'],
            ['CAUTION', 'Potential hazard — MAY cause minor or moderate injury', 'CAUTION: Hot surface. Allow motor housing to cool before touching.'],
            ['NOTICE', 'Non-injury information preventing equipment/property damage', 'NOTICE: Use only approved synthetic gear oil; do not overfill.'],
          ],
        },
        exampleTitle: 'Industrial Hydraulic Press Maintenance',
        exampleContext: 'Disconnecting a pressurized hydraulic line can inject high-pressure fluid or whip hoses violently.',
        examplePoints: [
          'Place WARNING before the disconnection step: "Release hydraulic pressure before disconnecting any hydraulic hose to prevent serious injury."',
          'Specify mandatory PPE icons: Safety glasses, protective gloves, and safety shoes.',
          'Enforce LOTO electrical/pump isolation prior to wrench contact.',
        ],
        keyTakeaways: [
          'Never hide hazards in prose or place warnings after the dangerous action.',
          'Reserve DANGER/WARNING/CAUTION for human injury and NOTICE for equipment damage.',
        ],
        toolsOverview: 'Authors and illustrators collaborate using safety symbol vector libraries and structured authoring alert tags.',
        toolIds: ['adobe-illustrator', 'arbortext-editor', 'ms-word'],
        references: ['ISO 20607 & ISO 12100', 'ANSI Z535 Safety Alert Standards', 'OSHA LOTO Procedure'],
        ioFlow: {
          input: 'Engineering Risk Assessment table',
          process: 'Map severity word + ISO pictogram + 3-part warning ahead of procedure step',
          output: 'Compliant pre-step safety block and PPE checklist',
        },
        workflowSteps: [
          'Review hazard type and severity from risk assessment.',
          'Assign exact signal word (DANGER / WARNING / CAUTION / NOTICE).',
          'Place warning text and vector icon immediately before the action step.',
        ],
        useCases: [
          { industry: 'Building Solutions (PWP Reference)', application: 'Warning triangle + dust mask & eye protection icons ahead of rotary sleeve cutting' },
          { industry: 'Renewable Energy', application: 'Arc-flash & LOTO isolation procedures in wind turbine service manuals' },
        ],
        stage3:
          id === 'mod-05-t6'
            ? {
                mode: 'sequence',
                title: 'Sequence the Lockout/Tagout (LOTO) Procedure',
                instructions: 'Put the LOTO isolation steps in strict safety order before servicing begins.',
                items: [
                  { id: 'l1', label: 'Switch OFF equipment and disconnect main energy source', detail: 'De-energize machine' },
                  { id: 'l2', label: 'Apply physical padlock and attach signed warning tag', detail: 'Lock & Tag' },
                  { id: 'l3', label: 'Verify zero energy (attempt start / test voltage / bleed pressure)', detail: 'Zero-energy check' },
                  { id: 'l4', label: 'Perform maintenance, then clear tools before removing lock & restoring power', detail: 'Safe return to service' },
                ],
                correctOrder: ['l1', 'l2', 'l3', 'l4'],
                successFeedback: 'LOTO sequence verified! Never skip the zero-energy verification step.',
              }
            : {
                mode: 'classify',
                title: 'Select the Right Safety Signal Word',
                instructions: 'Classify each hazard scenario into DANGER, WARNING, CAUTION, or NOTICE.',
                categories: [
                  { id: 'danger-warn', label: 'DANGER / WARNING', description: 'Death or serious injury hazard (immediate or potential)' },
                  { id: 'caution', label: 'CAUTION', description: 'Minor or moderate personal injury risk' },
                  { id: 'notice', label: 'NOTICE', description: 'Equipment damage or property protection only (no personal injury)' },
                ],
                items: [
                  { id: 'sf1', label: 'Live 480V busbar exposed inside main cabinet if opened energized', correctCategoryId: 'danger-warn', explanation: 'High-voltage electrocution causes death or serious injury (DANGER/WARNING).' },
                  { id: 'sf2', label: 'Warm motor casing at 65°C may cause minor skin burn if touched briefly', correctCategoryId: 'caution', explanation: 'Minor/moderate injury risk maps to CAUTION.' },
                  { id: 'sf3', label: 'Tightening M6 bolts past 5 Nm can strip the polymer housing threads', correctCategoryId: 'notice', explanation: 'Component/equipment damage without personal injury maps to NOTICE.' },
                ],
              },
        quiz: [
          {
            id: `q-${id}-1`,
            question: 'Where MUST a safety warning be placed inside a maintenance procedure?',
            options: [
              'Immediately BEFORE the hazardous step',
              'In an appendix at the very end of the manual',
              'After the step is already completed',
              'Only on the shipping cardboard box',
            ],
            correctIndex: 0,
            explanation: 'Safety warnings must appear BEFORE the hazardous action so the technician prevents the injury before acting.',
          },
          {
            id: `q-${id}-2`,
            question: 'Which signal word applies solely to preventing equipment damage without personal injury?',
            options: ['DANGER', 'WARNING', 'CAUTION', 'NOTICE'],
            correctIndex: 3,
            explanation: 'NOTICE addresses property or equipment damage only, never personal injury.',
          },
        ],
      })
    ),
  },

  /* -------------------------------------------------------
     MOD-06: PLM and Change Management
  ------------------------------------------------------- */
  {
    id: 'mod-06',
    code: 'MOD-06',
    title: 'PLM and Change Management',
    category: 'foundation',
    pathScope: 'shared',
    shortDescription:
      'Manage engineering data in PLM vaults, distinguish ECR vs. ECO, trace BOM impacts, and enforce revision control.',
    learningOutcomes: [
      'Explain how PLM serves as the Single Source of Truth for CAD, BOMs, and manuals',
      'Differentiate Engineering Change Request (ECR) from Engineering Change Order (ECO)',
      'Conduct change impact analysis across manuals, exploded views, WDMs, and revision tables',
    ],
    estimatedMinutes: 40,
    status: 'available',
    visualKind: 'plm',
    topics: ([
      ['mod-06-t1', 'MOD-06.1', 'Product Lifecycle Management (PLM)', 'Managing all CAD, BOM, document, and change data from concept through end-of-life.'],
      ['mod-06-t2', 'MOD-06.2', 'Product Lifecycle Stages', 'Supporting Concept, Design, Prototype, Testing, Manufacturing, Installation, Operation, Service, and Disposal.'],
      ['mod-06-t3', 'MOD-06.3', 'Engineering Changes', 'Why design, material, component, firmware, and safety modifications require synchronized manual updates.'],
      ['mod-06-t4', 'MOD-06.4', 'Engineering Change Request (ECR)', 'Formal proposal documenting change reason, affected parts, cost impact, and feasibility analysis.'],
      ['mod-06-t5', 'MOD-06.5', 'Engineering Change Order (ECO)', 'Authorized instruction releasing updated CAD, BOM revisions, and mandatory documentation updates.'],
      ['mod-06-t6', 'MOD-06.6', 'Document Revision Control', 'Managing Rev.00/01, version states, authors, approvers, and archiving superseded releases.'],
      ['mod-06-t7', 'MOD-06.7', 'Revision History', 'Maintaining transparent audit tables recording every change across manual revisions.'],
      ['mod-06-t8', 'MOD-06.8', 'BOM Management', 'Maintaining parent-child part relationships, quantities, and revision baselines for SPC and assembly manuals.'],
      ['mod-06-t9', 'MOD-06.9', 'Document Management', 'Centralized vaults storing CAD, STEP, XML, illustrations, and released PDFs with role permissions.'],
      ['mod-06-t10', 'MOD-06.10', 'PLM Workflow', 'Connecting Engineering CAD release -> PLM vault -> Authoring & Illustration -> Review -> Customer Release.'],
    ] as const).map(([id, code, title, shortIntro]) =>
      makeTopic({
        id,
        code,
        title,
        shortIntro,
        learningObjective: `Operate inside enterprise PLM workflows to maintain accurate revisions after engineering changes.`,
        definition: `${title}: ${shortIntro}`,
        explanation: [
          'In complex manufacturing, products evolve constantly. A design engineer might replace an M8 steering bolt with an M10 bolt or update a hydraulic seal supplier. If technical manuals remain at Rev.00 while factory production ships Rev.02 hardware, field repairs fail.',
          'PLM platforms such as Siemens Teamcenter, PTC Windchill, Dassault ENOVIA, Autodesk Fusion Manage, Oracle Agile PLM, and Aras Innovator connect CAD, BOM, ECR/ECO workflows, and released technical manuals in one traceable vault.',
        ],
        keyConcepts: [
          { term: 'ECR vs. ECO', detail: 'ECR proposes and analyzes a change; ECO authorizes implementation across CAD, BOM, and manuals.' },
          { term: 'Single Source of Truth', detail: 'Download only released PLM baselines—never email-attached drafts.' },
        ],
        terminology: [
          { term: 'Change Impact Analysis', detail: 'Identifying every manual, SPC figure, and WDM affected by an approved ECO.' },
          { term: 'Revision History Table', detail: 'Chronological log summarizing what changed in Rev.01, Rev.02, Rev.03, etc.' },
        ],
        diagrams: [
          {
            id: `${id}-diag`,
            kind: 'plm-change-flow',
            title: 'Engineering Change (ECR -> ECO) & Documentation Update Loop',
            caption: 'How a hardware modification cascades through CAD, BOM, illustrations, and manuals.',
            intendedVisualNote: 'Flowchart showing Identify Change -> ECR -> Review -> ECO -> Update CAD/BOM/Docs -> QA -> Release.',
          },
        ],
        exampleTitle: 'Steering Assembly Bolt Change (M8 -> M10)',
        exampleContext: 'When an automotive OEM upgrades an M8 steering fastener to M10, documentation must update synchronously.',
        examplePoints: [
          'Design raises ECR -> approved as ECO with revised CAD and updated BOM.',
          'Technical Illustrator updates exploded-view graphics and callout balloon size.',
          'Technical Author updates installation torque spec, spare parts list, and increments Revision History to Rev.01.',
        ],
        keyTakeaways: [
          'ECR requests change evaluation; ECO authorizes engineering & documentation execution.',
          'Never edit or ship released manuals outside revision-controlled PLM approval.',
        ],
        toolsOverview: 'Enterprise PLM & CCMS platforms coordinate CAD check-in/out, ECO notifications, and revision release gates.',
        toolIds: ['ccms-plm', 'cad-viewers', 'acrobat-collaboration'],
        references: ['Siemens Teamcenter / PTC Windchill Workflows', 'ISO 9001 Revision Traceability'],
        ioFlow: {
          input: 'Approved Engineering Change Order (ECO) + Delta BOM',
          process: 'Identify affected manual modules/figures -> Revise artwork & text -> Increment revision',
          output: 'Synchronized Rev+1 manual released in PLM',
        },
        workflowSteps: [
          'Read ECO scope and inspect updated CAD/BOM diff.',
          'Update affected illustrations, torque/part tables, and revision history.',
          'Route updated package through QA approval inside PLM.',
        ],
        useCases: [
          { industry: 'Automotive', application: 'Fastener/harness ECO synchronization across SPC, WDM, and Service Manuals' },
          { industry: 'Aerospace', application: 'Service Bulletin (SB) effectivity tracking in S1000D/PLM' },
        ],
        stage3:
          id === 'mod-06-t4' || id === 'mod-06-t5' || id === 'mod-06-t10'
            ? {
                mode: 'sequence',
                title: 'Sequence the Engineering Change Workflow',
                instructions: 'Order the controlled engineering change pipeline from change identification through customer documentation release.',
                items: [
                  { id: 'ec1', label: 'Raise Engineering Change Request (ECR) with impact & cost analysis', detail: 'Proposal stage' },
                  { id: 'ec2', label: 'Approve Engineering Change Order (ECO) & release updated CAD + BOM', detail: 'Authorization stage' },
                  { id: 'ec3', label: 'Update Manuals, Exploded Illustrations, BOM Lists & Revision History', detail: 'Documentation update' },
                  { id: 'ec4', label: 'Pass Quality Review & Release revised documentation in PLM', detail: 'Controlled release' },
                ],
                correctOrder: ['ec1', 'ec2', 'ec3', 'ec4'],
                successFeedback: 'Change workflow verified! ECOs trigger synchronized updates across CAD, BOM, artwork, and manuals.',
              }
            : {
                mode: 'audit',
                title: 'Change Impact & Revision History Audit',
                instructions: 'Spot the revision control violations in this documentation change record.',
                artifactTitle: 'Manual IM-1025 Revision Log',
                artifactLines: [
                  { id: 'plm-1', label: 'Rev.00', content: 'Initial Release — Approved by Engineering Manager (15-Jan-2026).', hasIssue: false, fixSuggestion: 'Proper initial baseline.' },
                  { id: 'plm-2', label: 'Rev.01', content: 'ECO-442 changed Bolt M8 to M10 in CAD & BOM; Service Manual updated, but Spare Parts Catalogue left on old M8 illustration.', hasIssue: true, issueType: 'Incomplete ECO Impact Analysis', fixSuggestion: 'Update ALL affected assets: Service Manual, Installation torque table, AND SPC exploded view.' },
                  { id: 'plm-3', label: 'Rev.02', content: 'Updated safety warning directly on released PDF without approval or incrementing revision number.', hasIssue: true, issueType: 'Uncontrolled Release Mutation', fixSuggestion: 'Never modify released documents silently; increment to Rev.02 and route for QA sign-off.' },
                ],
              },
        quiz: [
          {
            id: `q-${id}-1`,
            question: 'How does an Engineering Change Request (ECR) differ from an Engineering Change Order (ECO)?',
            options: [
              'An ECR proposes and evaluates a change; an ECO formally authorizes implementation',
              'An ECO is only for marketing brochures while ECR is for software',
              'They are identical names for an exploded view',
              'An ECR deletes revision history',
            ],
            correctIndex: 0,
            explanation: 'An ECR initiates evaluation (reason, cost, affected parts), whereas an approved ECO authorizes engineering and documentation updates.',
          },
        ],
      })
    ),
  },

  /* -------------------------------------------------------
     MOD-07: AI and Productivity in Technical Documentation
  ------------------------------------------------------- */
  {
    id: 'mod-07',
    code: 'MOD-07',
    title: 'AI and Productivity in Technical Documentation',
    category: 'foundation',
    pathScope: 'shared',
    shortDescription:
      'Leverage AI assistants responsibly for drafting, summarization, translation, and image support with mandatory engineering verification.',
    learningOutcomes: [
      'Apply AI tools effectively to drafting, grammar, summarization, and document diffing',
      'Recognize AI limitations regarding safety-critical steps, proprietary CAD data, and hallucinations',
      'Enforce human-in-the-loop verification against approved CAD, BOM, and standards',
    ],
    estimatedMinutes: 35,
    status: 'available',
    visualKind: 'ai',
    topics: ([
      ['mod-07-t1', 'MOD-07.1', 'Introduction to AI', 'Understanding generative and analytical AI systems as productivity assistants for technical teams.'],
      ['mod-07-t2', 'MOD-07.2', 'AI in Technical Documentation', 'Accelerating first drafts, summaries, comparison checks, metadata tagging, and search optimization.'],
      ['mod-07-t3', 'MOD-07.3', 'AI for Technical Authors', 'Turning raw SME notes into structured procedures, STE readability drafts, FAQs, and grammar checks.'],
      ['mod-07-t4', 'MOD-07.4', 'AI for Technical Illustrators', 'Using AI for concept visuals, background cleanup, and library sorting—while keeping CAD artwork CAD-accurate.'],
      ['mod-07-t5', 'MOD-07.5', 'AI-Assisted Translation', 'Combining DeepL / AI localization with CAT translation memory and human terminology verification.'],
      ['mod-07-t6', 'MOD-07.6', 'Productivity Applications', 'Automating meeting summaries, revision comparisons, review email drafts, and maintenance checklists.'],
      ['mod-07-t7', 'MOD-07.7', 'AI Limitations', 'Recognizing factual hallucinations, missing torque/safety precision, and blind spots on customer standards.'],
      ['mod-07-t8', 'MOD-07.8', 'Technical Verification', 'Validating every AI-assisted line directly against CAD assemblies, 2D drawings, BOMs, and SME review.'],
      ['mod-07-t9', 'MOD-07.9', 'Responsible AI Usage', 'Protecting confidential OEM CAD/specs and never auto-approving safety-critical instructions without SME sign-off.'],
    ] as const).map(([id, code, title, shortIntro]) =>
      makeTopic({
        id,
        code,
        title,
        shortIntro,
        learningObjective: `Use AI assistants productively inside documentation workflows while maintaining 100% engineering accuracy and data security.`,
        definition: `${title}: ${shortIntro}`,
        explanation: [
          'AI tools such as ChatGPT, Claude, Microsoft Copilot, Google Gemini, Grammarly, DeepL, and Adobe Firefly reduce repetitive effort—for example, comparing two 500-page revisions or drafting a procedure structure from messy SME meeting notes.',
          'However, AI does NOT possess engineering authority. AI can invent plausible-sounding torque numbers or omit critical hydraulic depressurization warnings. Therefore, human technical verification against CAD, BOM, and SME sign-off remains non-negotiable.',
        ],
        keyConcepts: [
          { term: 'Assistant, Not Authority', detail: 'AI accelerates drafting and cleanup; engineers and authors own technical truth.' },
          { term: 'CAD Accuracy Boundary', detail: 'Illustrators may clean photo backgrounds with AI, but spare-parts and assembly art must derive from verified CAD.' },
        ],
        terminology: [
          { term: 'Human-in-the-Loop (HITL)', detail: 'Mandatory expert engineering and editorial review of any AI-assisted draft.' },
          { term: 'Data Confidentiality', detail: 'Policy restricting upload of proprietary client CAD/IP into unapproved public AI endpoints.' },
        ],
        diagrams: [
          {
            id: `${id}-diag`,
            kind: 'ai-human-loop',
            title: 'Responsible AI + Human Engineering Verification Workflow',
            caption: 'Engineering Data -> Draft Assistance -> Technical Verification -> Final Approved Publication.',
            intendedVisualNote: 'Workflow schematic showing AI productivity steps gated by mandatory CAD/BOM & SME verification.',
          },
        ],
        exampleTitle: '500-Page Service Manual ECO Update',
        exampleContext: 'Updating a large industrial service manual after an engineering design modification.',
        examplePoints: [
          'Author uses enterprise AI to compare revision notes and flag impacted chapters quickly.',
          'AI assists with grammar consistency and pre-translation cleanup.',
          'Author verifies every updated torque value, LOTO warning, and part number directly against the ECO BOM before approval.',
        ],
        keyTakeaways: [
          'AI speeds up summarizing, rewriting, grammar checking, and initial drafting.',
          'Never trust AI-generated numbers, part IDs, or safety warnings without CAD/BOM/SME verification.',
        ],
        toolsOverview: 'Writing, grammar, translation, and imaging tools augment core authoring and illustration workflows.',
        toolIds: ['ai-productivity', 'cat-translation', 'acrobat-collaboration'],
        references: ['Company Data Security & IP Policy', 'Approved CAD/BOM Verification Checklist'],
        ioFlow: {
          input: 'Approved SME meeting notes (redacted if confidential)',
          process: 'AI draft structuring -> Human CAD/BOM & STE verification',
          output: 'Verified procedural draft ready for SME sign-off',
        },
        workflowSteps: [
          'Sanitize inputs per company confidentiality guidelines.',
          'Generate structured draft or grammar suggestions.',
          'Cross-check every technical claim, unit, and safety warning against CAD/BOM.',
        ],
        useCases: [
          { industry: 'Enterprise Manufacturing', application: 'Summarizing engineering review meetings & accelerating 500-page revision comparisons' },
        ],
        stage3: {
          mode: 'audit',
          title: 'Human Verification of an AI-Drafted Procedure',
          instructions: 'An AI assistant generated this draft from rough notes. Identify the hallucinations, missing safety checks, and security/accuracy errors.',
          artifactTitle: 'AI Draft: Hydraulic Filter Replacement',
          artifactLines: [
            { id: 'ai-1', label: 'Step 1', content: 'Switch off machine and apply Lockout/Tagout (LOTO) per plant safety rules.', hasIssue: false, fixSuggestion: 'Valid safety isolation prerequisite.' },
            { id: 'ai-2', label: 'Step 2', content: 'AI assumed tightening torque is "around 45 Nm" because similar filters use that value (no BOM/drawing cited).', hasIssue: true, issueType: 'Unverified Engineering Value (Hallucination)', fixSuggestion: 'Delete guessed number; verify exact torque from released Engineering Drawing or ECO.' },
            { id: 'ai-3', label: 'Step 3', content: 'Skipped releasing residual hydraulic circuit pressure before unscrewing the filter bowl.', hasIssue: true, issueType: 'Critical Omitted Safety Warning', fixSuggestion: 'Insert WARNING + depressurization step BEFORE loosening any hydraulic filter fitting.' },
            { id: 'ai-4', label: 'Step 4', content: 'Install approved replacement element matching BOM Part Number and inspect for leaks after startup.', hasIssue: false, fixSuggestion: 'Sound procedure when paired with verified BOM part #.' },
          ],
        },
        quiz: [
          {
            id: `q-${id}-1`,
            question: 'Why must human authors and illustrators always verify AI-generated documentation?',
            options: [
              'AI can fabricate incorrect specs, miss safety-critical steps, and lacks accountability for regulatory compliance',
              'AI cannot generate complete sentences',
              'CAD software automatically blocks PDF files containing AI text',
              'Human verification is only needed for marketing slogans',
            ],
            correctIndex: 0,
            explanation: 'AI can hallucinate specs or omit critical warnings; engineering accuracy and safety compliance remain the human team’s responsibility.',
          },
        ],
      })
    ),
  },
];
