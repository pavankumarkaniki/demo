import type { IndustryPublicationMapping, LearningPathId } from '../../types/techPubs';

export interface DisciplineProfile {
  id: LearningPathId;
  title: string;
  tagline: string;
  coreMandate: string;
  description: string;
  focusAreas: string[];
  showcaseItems: {
    label: string;
    detail: string;
  }[];
  representativeDeliverables: string[];
  coreTooling: string[];
  ctaLabel: string;
}

export const DISCIPLINE_PROFILES: Record<LearningPathId, DisciplineProfile> = {
  illustrator: {
    id: 'illustrator',
    title: 'Technical Illustrator',
    tagline: 'Visual Engineering Communication',
    coreMandate: 'Converts engineering CAD models, assemblies, and BOMs into accurate technical visuals.',
    description:
      'Transforms 3D CAD models, STEP assemblies, and engineering drawings into simplified isometric, exploded, sectional, and callout-driven visuals for parts catalogues and service manuals.',
    focusAreas: [
      'Engineering visualization & CAD model interpretation',
      'Exploded, isometric, sectional, detail & orthographic views',
      'Component identification, balloons & callouts',
      'Leader lines, line weights & illustration simplification',
      'Illustration software (IsoDraw, Creo Illustrate, Composer)',
      '3D publishing & visual quality control',
    ],
    showcaseItems: [
      { label: 'CAD Model', detail: 'STEP / native 3D assembly hierarchy & part origin' },
      { label: 'Exploded Illustration', detail: 'Axis-aligned separation preserving assembly sequence' },
      { label: 'Component Identification', detail: 'Numbered balloons & leader lines mapped to BOM' },
      { label: 'Technical Drawing', detail: 'Orthographic & sectional cuts with standard line types' },
    ],
    representativeDeliverables: [
      'Exploded parts figures (IPC / SPC)',
      'Cross-sectional & cutaway assemblies',
      'Text-free visual installation sequence panels',
      'Component callout & wiring harness sheets',
      'Interactive 3D views & animated service sequences',
    ],
    coreTooling: ['Arbortext IsoDraw', 'Creo Illustrate', 'SOLIDWORKS Composer', 'Adobe Illustrator', 'Photoshop', 'Cortona3D'],
    ctaLabel: 'Explore Technical Illustrator',
  },
  author: {
    id: 'author',
    title: 'Technical Author',
    tagline: 'Structured Engineering Documentation',
    coreMandate: 'Converts engineering specifications and procedures into clear, structured, user-focused documents.',
    description:
      'Transforms engineering specs, BOMs, and SME input into clear, safe, standards-compliant installation manuals, service procedures, XML data modules, and controlled publications.',
    focusAreas: [
      'Technical writing & audience-specific document structure',
      'Action-oriented installation & maintenance procedures',
      'Simplified Technical English (STE) & terminology control',
      'Safety alert hierarchy (DANGER, WARNING, CAUTION, NOTICE)',
      'XML & structured authoring (S1000D, DITA, CCMS)',
      'Document control, revision logs & editorial QC',
    ],
    showcaseItems: [
      { label: 'Technical Writing', detail: 'Active-voice imperative steps following STE rules' },
      { label: 'Installation Procedure', detail: 'Sequenced steps with torque & dimensional tables' },
      { label: 'Safety Instructions', detail: 'Hazard alerts & PPE warnings placed prior to risk' },
      { label: 'Structured Manual Page', detail: 'XML/DTP-governed layout with revision metadata' },
    ],
    representativeDeliverables: [
      'Installation Manuals (IM) & Quick Reference Guides',
      'Operation & Maintenance Manuals (O&M / AMM)',
      'Standardized hazard & Lockout/Tagout (LOTO) notices',
      'Troubleshooting guides & Service Manuals',
      'Structured XML Data Modules & revision histories',
    ],
    coreTooling: ['Microsoft Word', 'Adobe InDesign', 'Arbortext Editor', 'Oxygen XML', 'Teamcenter / Windchill', 'Trados / MemoQ'],
    ctaLabel: 'Explore Technical Author',
  },
};

export interface CollaborativeWorkflowStep {
  stepNumber: string;
  title: string;
  owner: string;
  summary: string;
  artifacts: string[];
}

export const COLLABORATIVE_WORKFLOW: CollaborativeWorkflowStep[] = [
  {
    stepNumber: '01',
    title: 'Engineering Information',
    owner: 'Design & R&D Engineering',
    summary: 'Raw engineering truth arrives from CAD systems, STEP exports, 2D drawings, Bills of Materials (BOM), and testing reports.',
    artifacts: ['3D CAD / STEP', '2D Drawings', 'Approved BOM', 'Test Specs'],
  },
  {
    stepNumber: '02',
    title: 'Product Understanding',
    owner: 'Illustrator + Author + SMEs',
    summary: 'Both disciplines inspect the product assembly, identify target users, assess hazards, and map required manuals against standards.',
    artifacts: ['Audience Matrix', 'Risk Assessment', 'Doc Plan'],
  },
  {
    stepNumber: '03',
    title: 'Technical Illustration + Authoring',
    owner: 'Illustrator & Author in Parallel',
    summary: 'Illustrators produce simplified exploded views and callout sheets while authors write STE procedures, safety warnings, and spec tables sharing identical BOM terminology.',
    artifacts: ['Exploded Views', 'Balloon Callouts', 'STE Steps', 'Safety Alerts'],
  },
  {
    stepNumber: '04',
    title: 'Technical Review',
    owner: 'SMEs, QA & Editorial Leads',
    summary: 'Cross-functional inspection verifies technical accuracy, illustration-to-text match, safety compliance, and revision control.',
    artifacts: ['QC Checklists', 'Annotated PDFs', 'Customer Sign-Off'],
  },
  {
    stepNumber: '05',
    title: 'Technical Publication',
    owner: 'Publishing & PLM / CCMS',
    summary: 'Text and artwork merge into controlled PDF, HTML5, XML (S1000D), or Interactive 3D deliverables managed under strict revision history.',
    artifacts: ['PDF / HTML5', 'S1000D IETM', 'Localized Packs'],
  },
  {
    stepNumber: '06',
    title: 'End User',
    owner: 'Operators, Installers & Technicians',
    summary: 'Field teams install, operate, maintain, troubleshoot, and order spare parts safely without guesswork.',
    artifacts: ['Safe Installation', 'Accurate Parts Orders', 'Reduced Downtime'],
  },
];

export const PUBLICATION_EXAMPLES = [
  {
    code: 'IM',
    title: 'Installation Manual',
    audience: 'Field Installers & Commissioning Engineers',
    summary: 'Guides site preparation, clearances, assembly sequence, torque limits, and safe startup.',
  },
  {
    code: 'O&M',
    title: 'Operation & Maintenance Manual',
    audience: 'Machine Operators & Plant Technicians',
    summary: 'Covers safe operation, inspection intervals, lubrication, routine servicing, and emergency shutdown.',
  },
  {
    code: 'SPC',
    title: 'Spare Parts Catalogue',
    audience: 'Parts Teams, Procurement & Service Depots',
    summary: 'Pairs exploded-view illustrations with balloon numbers and BOM part numbers for exact ordering.',
  },
  {
    code: 'IPC',
    title: 'Illustrated Parts Catalogue',
    audience: 'Aerospace & Defence Maintenance Teams',
    summary: 'Standardized hierarchical breakdown of replaceable assemblies, effectivity codes, and quantities.',
  },
  {
    code: 'WDM',
    title: 'Wiring Diagram Manual',
    audience: 'Electrical & Avionics Technicians',
    summary: 'Documents harness routing, connector pinouts, circuit protection, and fault isolation paths.',
  },
  {
    code: 'SM',
    title: 'Service Manual',
    audience: 'Workshop & Overhaul Technicians',
    summary: 'Provides deep disassembly, tolerance inspection, calibration, and rebuild procedures.',
  },
  {
    code: 'WI',
    title: 'Technical / Work Instructions',
    audience: 'Shop-Floor Assembly & Field Crews',
    summary: 'Focused step-by-step action cards and Standard Operating Procedures (SOP) for repeatable tasks.',
  },
];

export const INDUSTRY_PUBLICATIONS_MATRIX: IndustryPublicationMapping[] = [
  {
    id: 'aerospace',
    sector: 'Aerospace',
    status: 'available',
    manuals: [
      { code: 'IPC', name: 'Illustrated Parts Catalogue', focus: 'ATA/S1000D exploded assemblies and replaceable part effectivity' },
      { code: 'CMM', name: 'Component Maintenance Manual', focus: 'Bench-level overhaul, test, and repair of individual subassemblies' },
      { code: 'AMM', name: 'Aircraft Maintenance Manual', focus: 'On-aircraft servicing, removal/installation, and functional checks' },
      { code: 'SRM', name: 'Structural Repair Manual', focus: 'Airframe damage limits, fastener sizing, and approved repairs' },
      { code: 'WDM', name: 'Wiring Diagram Manual', focus: 'Avionics harnesses, terminal blocks, and schematic tracing' },
      { code: 'SB', name: 'Service Bulletin', focus: 'Mandatory or recommended post-delivery engineering modifications' },
    ],
    note: 'Strictly governed by ASD S1000D, ATA iSpec 2200, and Simplified Technical English (STE).',
  },
  {
    id: 'auto-rail-agri-heavy',
    sector: 'Automotive (2W, 3W, 4W), Rail, Agriculture & Heavy Engineering',
    status: 'available',
    manuals: [
      { code: 'SPC', name: 'Spare Parts Catalogue', focus: 'Exploded subassembly diagrams mapped to ERP/PLM part numbers' },
      { code: 'WDM', name: 'Wiring Diagram Manual', focus: 'Vehicle/machine electrical harnesses, relays, sensors, and fuses' },
      { code: 'IM', name: 'Installation Manual', focus: 'Attachment mounting, commissioning, and pre-delivery setup' },
      { code: 'O&M', name: 'Operation & Maintenance Manual', focus: 'Safe daily operation, fluid intervals, LOTO, and preventive checks' },
      { code: 'QRG', name: 'Quick Reference Guide', focus: 'Concise cab/operator visual summaries and warning symbol legends' },
    ],
    note: 'Combines high-volume CAD illustration with ISO 20607 machinery safety compliance.',
  },
  {
    id: 'renewable-energy',
    sector: 'Renewable Energy',
    status: 'available',
    manuals: [
      { code: 'SPC / SPL', name: 'Spare Parts Catalogue / List', focus: 'Wind turbine, inverter, and tracker component identification' },
      { code: 'WDM', name: 'Wiring Diagram Manual', focus: 'High-voltage DC/AC grid interconnections and earthing diagrams' },
      { code: 'IM', name: 'Installation Manual', focus: 'Site mechanical rigging, torque tables, and commissioning checks' },
      { code: 'O&M', name: 'Operation & Maintenance Manual', focus: 'Scheduled inspection, LOTO isolation, and safety procedures' },
      { code: 'QRG', name: 'Quick Reference Guide', focus: 'Rapid field troubleshooting and emergency shutdown actions' },
    ],
    note: 'Heavy emphasis on electrical hazard warnings, PPE, and remote field clarity.',
  },
  {
    id: 'building-solutions',
    sector: 'Building Solutions',
    status: 'in-progress',
    manuals: [],
    note: 'Marked as In-Progress in the training curriculum matrix. Complete domain modules will be added once the curriculum package is released.',
  },
  {
    id: 'oil-and-gas',
    sector: 'Oil and Gas',
    status: 'in-progress',
    manuals: [],
    note: 'Marked as In-Progress in the training curriculum matrix. Complete domain modules will be added once the curriculum package is released.',
  },
];
