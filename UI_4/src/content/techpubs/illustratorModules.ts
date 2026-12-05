import type {
  LearningModuleSpec,
  LearningTopic,
  ModuleStatus,
  TechnicalDiagramKind,
  TopicActivitySpec,
} from '../../types/techPubs';
import { PWP_ILLUSTRATOR_IDENTIFY_ACTIVITY } from './pwpReferenceLab';

interface TiTopicSeed {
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

function makeTiTopic(t: TiTopicSeed): LearningTopic {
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
        { term: 'Precision Over Decoration', detail: 'Technical illustrations strip away cosmetic noise to communicate assembly, fit, and part identity.' },
        { term: 'BOM & View Fidelity', detail: 'Every depicted part, balloon, and leader line must reconcile 1:1 with engineering CAD and BOM.' },
      ],
      terminology: [
        { term: 'Projection / View Angle', detail: 'Standardized camera orientation (Isometric, Orthographic, Exploded, Section, Cutaway).' },
        { term: 'Callout & Balloon', detail: 'Numbered marker connected by a clean leader line pointing directly to the component surface.' },
      ],
      diagrams: [
        {
          id: `${t.id}-diag`,
          kind: t.diagramKind,
          title: `${t.title} — Engineering Visual Reference`,
          caption: `Technical illustration diagram demonstrating ${t.title}.`,
          intendedVisualNote: `Clean engineering vector diagram illustrating ${t.title}.`,
        },
      ],
      realWorldExample: {
        title: `Applying ${t.title} in Industrial Service & Parts Docs`,
        context: 'Visual clarity eliminates guesswork for global assembly and maintenance crews.',
        points: [
          'Select an orientation where hidden fasteners and mating surfaces remain legible.',
          'Simplify cosmetic fillets, threads, and logos before exporting vector paths.',
          'Validate all callouts against the Illustration Quality Checklist prior to publication.',
        ],
      },
      keyTakeaways: [
        t.shortIntro,
        'Always verify visual clarity, scale consistency, and BOM match before delivery.',
      ],
    },
    stage2: {
      overview: `Tools and CAD formats directly used by Technical Illustrators for ${t.title.toLowerCase()}.`,
      toolIds: t.toolIds,
      engineeringReferences: ['3D CAD / STEP Geometry', '2D Engineering Drawings', 'Approved BOM & Illustration Style Guide'],
      inputOutputExample: {
        input: 'Native/Neutral CAD Assembly + Approved BOM',
        process: `Import -> Simplify cosmetic features -> Apply ${t.title} -> Vector/3D QA`,
        output: 'Publication-ready CGM/SVG/PDF/3D figure',
      },
      workflowSteps: [
        'Receive CAD/STEP file and inspect assembly tree against BOM.',
        `Execute ${t.title} view setup and simplification inside illustration software.`,
        'Verify line weights, leader angles, and orientation before QA sign-off.',
      ],
      useCases: [
        { industry: 'Spare Parts & Service Manuals', application: `Using ${t.title.toLowerCase()} to accelerate technician component identification` },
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

const DEFAULT_ILLUSTRATOR_IDENTIFY: TopicActivitySpec = {
  mode: 'identify',
  title: 'Identify Technical Illustration Components & Views',
  instructions: 'Inspect the engineering diagram cues and select the accurate technical illustration choice.',
  visualContext: 'valve-section',
  targets: [
    {
      id: 'ti-v1',
      calloutNumber: 'A',
      prompt: 'Which view cuts partially through an outer housing so both exterior shape and internal gears/seals appear together?',
      options: ['Perspective Marketing Render', 'Cutaway / Sectional View', 'Wireframe Only'],
      correctOption: 'Cutaway / Sectional View',
      explanation: 'Cutaway and sectional views reveal internal bores, seals, and gears while preserving outer housing context.',
    },
    {
      id: 'ti-v2',
      calloutNumber: 'B',
      prompt: 'Which geometric detail should be simplified/removed when preparing a 2D line illustration from CAD?',
      options: ['Tiny cosmetic fillets, surface threads, and decorative logos', 'Critical mounting bolt holes and sealing rings', 'Assembly mating axis alignment'],
      correctOption: 'Tiny cosmetic fillets, surface threads, and decorative logos',
      explanation: 'Removing cosmetic fillets and dense thread lines prevents dark ink blobs and keeps technical callouts legible.',
    },
  ],
};

const BALLOON_AUDIT_ACTIVITY: TopicActivitySpec = {
  mode: 'audit',
  title: 'Illustration Quality Control & Balloon Audit',
  instructions: 'Review this exploded assembly illustration QC report and flag every visual compliance defect.',
  artifactTitle: 'QC Sheet — Industrial Ball Valve Exploded Figure',
  artifactLines: [
    { id: 'qc1', label: 'Balloons 01–06', content: 'Circular numbered balloons aligned in clockwise perimeter order with 45° non-crossing leader lines.', hasIssue: false, fixSuggestion: 'Follows best-practice perimeter alignment.' },
    { id: 'qc2', label: 'Leader Line 04', content: 'Leader line 04 crosses diagonally over Leader Line 02 and stops in open air near the valve stem.', hasIssue: true, issueType: 'Crossing Leader / Floating Termination', fixSuggestion: 'Reroute leader lines so they NEVER cross, and terminate arrowheads/dots firmly on the part edge/surface.' },
    { id: 'qc3', label: 'Thread Geometry', content: 'Raw helical CAD threads exported directly on M12 studs, creating solid black clutter at print size.', hasIssue: true, issueType: 'Insufficient CAD Simplification', fixSuggestion: 'Simplify helical threads and tiny fillets so line weights stay crisp at manual print scale.' },
    { id: 'qc4', label: 'Line Hierarchy', content: 'Visible outer edges rendered at 0.35 mm, internal detail at 0.18 mm, center axes rendered as chain dash-dot lines.', hasIssue: false, fixSuggestion: 'Proper engineering line-weight contrast.' },
  ],
};

const CAD_CLASSIFY_ACTIVITY: TopicActivitySpec = {
  mode: 'classify',
  title: 'Match CAD File Formats & Tools to Illustration Purpose',
  instructions: 'Assign each file extension or tool to its engineering role in Technical Illustration.',
  categories: [
    { id: 'neutral', label: 'Neutral 3D Exchange', description: 'Cross-platform CAD exchange formats (STEP, IGES, Parasolid, JT)' },
    { id: 'native', label: 'Native CAD Assemblies', description: 'Platform-specific engineering design files' },
    { id: 'illus', label: 'Illustration / 3D Publishing', description: 'Specialized artwork & interactive publication tools' },
  ],
  items: [
    { id: 'cf1', label: '.stp / .step (Neutral 3D CAD Exchange)', correctCategoryId: 'neutral', explanation: 'STEP is the primary neutral 3D format imported into IsoDraw, Composer, and Creo Illustrate.' },
    { id: 'cf2', label: '.sldprt / .sldasm & .CATPart / .CATProduct', correctCategoryId: 'native', explanation: 'Native SolidWorks and CATIA part/assembly files from OEM design teams.' },
    { id: 'cf3', label: 'Arbortext IsoDraw & Creo Illustrate', correctCategoryId: 'illus', explanation: 'Dedicated CAD-to-vector and interactive 3D technical illustration suites.' },
    { id: 'cf4', label: '.igs (IGES Surface) & .x_t (Parasolid)', correctCategoryId: 'neutral', explanation: 'Neutral surface and solid kernel exchange formats.' },
  ],
};

export const ILLUSTRATOR_MODULES: LearningModuleSpec[] = [
  /* -------------------------------------------------------
     TI-01: Technical Illustration Fundamentals (19 topics)
  ------------------------------------------------------- */
  {
    id: 'ti-01',
    code: 'TI-01',
    title: 'Technical Illustration Fundamentals',
    category: 'illustrator',
    pathScope: 'illustrator',
    shortDescription:
      'Master orthographic, isometric, exploded, sectional, detail, and cutaway views alongside line types, callouts, simplification, and QC.',
    learningOutcomes: [
      'Select the exact projection or cutaway view required for user, service, or parts manuals',
      'Apply standardized visible, hidden, center, section, and leader lines cleanly',
      'Simplify CAD geometry and pass the 10-point Illustration Quality Checklist',
    ],
    estimatedMinutes: 60,
    status: 'available',
    visualKind: 'ti-fundamentals',
    topics: ([
      ['ti-01-t1', 'TI-01.1', 'What Is Technical Illustration?', 'Converting engineering geometry into simplified, high-clarity technical visuals prioritized for function over decoration.', 'illustration-views', ['arbortext-isodraw', 'adobe-illustrator']],
      ['ti-01-t2', 'TI-01.2', 'Importance and Applications', 'Powering Spare Parts Catalogues (SPC), Installation Manuals, Service Manuals, WDMs, and IETMs.', 'uponor-blueprint', ['arbortext-isodraw', 'solidworks-composer']],
      ['ti-01-t3', 'TI-01.3', 'Types of Technical Illustrations', 'Overview of the 7 core engineering illustration views and when to deploy each.', 'illustration-views', ['arbortext-isodraw', 'creo-illustrate']],
      ['ti-01-t4', 'TI-01.4', 'Isometric Views', 'True 3D proportional views (30° axes) ideal for product overviews and assembly context.', 'illustration-views', ['arbortext-isodraw', 'solidworks-composer']],
      ['ti-01-t5', 'TI-01.5', 'Exploded Views', 'Separating components along assembly axes to reveal installation order and every spare part.', 'illustration-views', ['arbortext-isodraw', 'creo-illustrate']],
      ['ti-01-t6', 'TI-01.6', 'Sectional Views', 'Cutting through an object plane to expose internal seals, bores, bearings, and clearances.', 'illustration-views', ['cad-viewers', 'arbortext-isodraw']],
      ['ti-01-t7', 'TI-01.7', 'Detail Views', 'Zoomed callout enlargements magnifying small fasteners, O-rings, seals, and seating edges.', 'uponor-blueprint', ['adobe-illustrator', 'arbortext-isodraw']],
      ['ti-01-t8', 'TI-01.8', 'Perspective Views', 'Natural eye-converging projections used selectively for brochures and spatial orientation.', 'illustration-views', ['solidworks-composer', 'adobe-illustrator']],
      ['ti-01-t9', 'TI-01.9', 'Orthographic Views', 'Flat Front, Top, Side, and Rear 2D projections used for engineering inspection and clearances.', 'illustration-views', ['cad-systems', 'arbortext-isodraw']],
      ['ti-01-t10', 'TI-01.10', 'Cutaway Views', 'Combining external housing geometry and exposed internal mechanisms in a single graphic.', 'illustration-views', ['creo-illustrate', 'adobe-illustrator']],
      ['ti-01-t11', 'TI-01.11', 'Sources of Illustration Data', 'Extracting geometry from 3D CAD, STEP files, engineering drawings, BOMs, and prototype photos.', 'cad-formats', ['cad-viewers', 'cad-systems']],
      ['ti-01-t12', 'TI-01.12', 'Components of a Technical Illustration', 'Integrating view geometry, balloons, leader lines, direction arrows, section lines, notes, and revision metadata.', 'balloons-linetypes', ['arbortext-isodraw', 'adobe-illustrator']],
      ['ti-01-t13', 'TI-01.13', 'Balloons and Callouts', 'Numbered circles linked to parts lists and procedures for unambiguous component identification.', 'balloons-linetypes', ['arbortext-isodraw', 'solidworks-composer']],
      ['ti-01-t14', 'TI-01.14', 'Leader Lines', 'Non-crossing angled connectors terminating precisely on component edges or surfaces.', 'balloons-linetypes', ['arbortext-isodraw', 'adobe-illustrator']],
      ['ti-01-t15', 'TI-01.15', 'Line Types', 'Differentiating Visible, Hidden (dashed), Center (dash-dot), Leader, and Section cut lines.', 'balloons-linetypes', ['arbortext-isodraw', 'adobe-illustrator']],
      ['ti-01-t16', 'TI-01.16', 'Illustration Simplification', 'Removing cosmetic fillets, helical threads, tiny chamfers, and logos to keep prints crisp.', 'illustration-views', ['arbortext-isodraw', 'creo-illustrate']],
      ['ti-01-t17', 'TI-01.17', 'Illustration Standards', 'Enforcing scale consistency, alignment, clean white space, and customer visual specifications.', 'balloons-linetypes', ['arbortext-isodraw', 'adobe-illustrator']],
      ['ti-01-t18', 'TI-01.18', 'Colour Usage', 'Prioritizing black-and-white / grayscale line art with restrained highlight colors for alerts or direction.', 'uponor-blueprint', ['adobe-illustrator', 'adobe-photoshop']],
      ['ti-01-t19', 'TI-01.19', 'Illustration Quality Checklist', '10-point pre-delivery verification: view, completeness, assembly order, balloons, leaders, thickness, and scale.', 'balloons-linetypes', ['arbortext-isodraw', 'acrobat-collaboration']],
    ] as const).map(([id, code, title, shortIntro, diag, tools]) =>
      makeTiTopic({
        id,
        code,
        title,
        shortIntro,
        objective: `Master ${title.toLowerCase()} rules and apply them to real mechanical assemblies.`,
        definition: `${title}: ${shortIntro}`,
        explanation: [
          `Technical illustration prioritizes engineering precision and instant comprehension over artistic styling. Every line weight, view angle, and balloon exists to help a technician assemble, inspect, or order parts without reading long paragraphs.`,
          `In the Wall Seal PWP reference manual, notice how cutaway views, zoomed detail bubbles, directional arrows, and bold ✓/✗ seating indicators communicate multi-step installation cleanly across languages.`,
        ],
        diagramKind: diag,
        toolIds: [...tools],
        stage3:
          id === 'ti-01-t2' || id === 'ti-01-t7' || id === 'ti-01-t18'
            ? PWP_ILLUSTRATOR_IDENTIFY_ACTIVITY
            : id === 'ti-01-t13' || id === 'ti-01-t14' || id === 'ti-01-t15' || id === 'ti-01-t19'
            ? BALLOON_AUDIT_ACTIVITY
            : DEFAULT_ILLUSTRATOR_IDENTIFY,
        quizQ: {
          question:
            id === 'ti-01-t5'
              ? 'What is the primary purpose of an Exploded View illustration?'
              : id === 'ti-01-t16'
              ? 'Which features should an illustrator remove during Illustration Simplification?'
              : `Which practice best defines ${title}?`,
          options:
            id === 'ti-01-t5'
              ? [
                  'Separating components along assembly axes while preserving assembly order and part identity',
                  'Applying photorealistic lighting shadows to hide fasteners',
                  'Converting 3D models into random unstructured icons',
                  'Removing all item balloons',
                ]
              : id === 'ti-01-t16'
              ? [
                  'Cosmetic fillets, dense helical threads, tiny holes, and decorative logos',
                  'Primary mounting bolts and safety labels',
                  'Exploded assembly axes',
                  'Numbered item balloons',
                ]
              : [
                  shortIntro,
                  'Adding decorative gradients and artistic shading regardless of BOM accuracy',
                  'Skipping leader line checks to finish faster',
                  'Replacing engineering tolerances with approximations',
                ],
          correctIndex: 0,
          explanation: `${title} ensures technical clarity, BOM fidelity, and visual legibility for field technicians.`,
        },
      })
    ),
  },

  /* -------------------------------------------------------
     TI-02: CAD and Engineering Model Interpretation (13 topics)
  ------------------------------------------------------- */
  {
    id: 'ti-02',
    code: 'TI-02',
    title: 'CAD and Engineering Model Interpretation',
    category: 'illustrator',
    pathScope: 'illustrator',
    shortDescription:
      'Navigate 3D CAD structures, product assemblies, neutral formats (STEP, IGES, Parasolid), native CAD tools, 2D drawings, and BOMs.',
    learningOutcomes: [
      'Interrogate 3D assembly trees and subassembly parent-child hierarchies',
      'Distinguish neutral CAD formats (STEP, IGES, Parasolid, JT) from native CAD files',
      'Cross-verify 2D engineering tolerances and BOM quantities against 3D CAD models',
    ],
    estimatedMinutes: 45,
    status: 'available',
    visualKind: 'ti-cad',
    topics: ([
      ['ti-02-t1', 'TI-02.1', 'Introduction to CAD Models', 'How 3D digital prototypes replace physical teardowns as the illustrator’s primary geometry source.', 'cad-formats'],
      ['ti-02-t2', 'TI-02.2', '3D Model Structure', 'Understanding parts, bodies, subassemblies, coordinate origins, and tree hierarchy.', 'bom-structure'],
      ['ti-02-t3', 'TI-02.3', 'Product Assembly', 'Tracing mating constraints, insertion directions, and fastener stacks inside an assembly.', 'illustration-views'],
      ['ti-02-t4', 'TI-02.4', 'Component Identification', 'Matching CAD instance names and geometry features directly to spare part descriptions.', 'bom-structure'],
      ['ti-02-t5', 'TI-02.5', 'STEP File Format', 'ISO 10303 neutral 3D exchange (.stp/.step) preserving solid assemblies across CAD vendors.', 'cad-formats'],
      ['ti-02-t6', 'TI-02.6', 'IGES File Format', 'Legacy neutral surface exchange (.igs/.iges) and handling open surface healing on import.', 'cad-formats'],
      ['ti-02-t7', 'TI-02.7', 'SolidWorks', 'Interpreting .sldprt and .sldasm manufacturing assemblies and configurations.', 'cad-formats'],
      ['ti-02-t8', 'TI-02.8', 'Creo', 'Interpreting PTC Creo (.prt/.asm) assemblies common in automotive and heavy engineering.', 'cad-formats'],
      ['ti-02-t9', 'TI-02.9', 'CATIA', 'Navigating .CATPart and .CATProduct aerospace and automotive surfacing assemblies.', 'cad-formats'],
      ['ti-02-t10', 'TI-02.10', 'Siemens NX', 'Handling high-complexity Siemens NX aerospace and industrial turbine assemblies.', 'cad-formats'],
      ['ti-02-t11', 'TI-02.11', 'Parasolid', 'Understanding .x_t / .x_b geometric kernel files shared between solid modelers.', 'cad-formats'],
      ['ti-02-t12', 'TI-02.12', 'Engineering Drawing Interpretation', 'Reading 2D projections, Ø/R symbols, ± tolerances, torque notes, and revision blocks.', 'illustration-views'],
      ['ti-02-t13', 'TI-02.13', 'BOM Interpretation', 'Reconciling CAD part counts, hardware kits, and subassemblies against engineering BOM tables.', 'bom-structure'],
    ] as const).map(([id, code, title, shortIntro, diag]) =>
      makeTiTopic({
        id,
        code,
        title,
        shortIntro,
        objective: `Interpret ${title} reliably when preparing CAD assemblies for illustration.`,
        definition: `${title}: ${shortIntro}`,
        explanation: [
          'Engineering teams work across SolidWorks, PTC Creo, CATIA, and Siemens NX. Technical Illustrators frequently receive neutral STEP (.stp/.step), IGES (.igs), JT, or Parasolid (.x_t) exports rather than native CAD.',
          'Before exploding a single bolt, the illustrator inspects the assembly tree, hides reference planes/covers, verifies BOM quantities, and reads 2D drawing notes for torque and orientation details.',
        ],
        diagramKind: diag,
        toolIds: ['cad-viewers', 'cad-systems', 'arbortext-isodraw'],
        stage3: CAD_CLASSIFY_ACTIVITY,
        quizQ: {
          question: `Which neutral 3D CAD format (.stp/.step) is most widely used to transfer solid assemblies into technical illustration tools?`,
          options: ['STEP (ISO 10303)', 'MP3 Audio', 'Plain TXT Notepad', 'CSS Stylesheet'],
          correctIndex: 0,
          explanation: 'STEP (.stp/.step) preserves 3D solid geometry and assembly structure across heterogeneous CAD systems.',
        },
      })
    ),
  },

  /* -------------------------------------------------------
     TI-03: Technical Illustration Software and Tools (10 topics)
  ------------------------------------------------------- */
  {
    id: 'ti-03',
    code: 'TI-03',
    title: 'Technical Illustration Software and Tools',
    category: 'illustrator',
    pathScope: 'illustrator',
    shortDescription:
      'Compare and operate Arbortext IsoDraw, Creo Illustrate, SolidWorks Composer, Illustrator, Photoshop, and Cortona3D.',
    learningOutcomes: [
      'Select the optimal tool for 2D vector SPC art, 3D interactive figures, or raster prep',
      'Execute CAD import/export, vector cleanup, and multi-format publishing pipelines',
    ],
    estimatedMinutes: 40,
    status: 'available',
    visualKind: 'ti-tools',
    topics: ([
      ['ti-03-t1', 'TI-03.1', 'Arbortext IsoDraw', 'Dedicated 2D/3D CAD-to-vector illustration suite with BOM-linked balloons and thick/thin line projection.', ['arbortext-isodraw', 'cad-viewers']],
      ['ti-03-t2', 'TI-03.2', 'Creo Illustrate', 'Associative 3D illustration and animated service sequence tool tightly coupled to Creo & Windchill.', ['creo-illustrate', 'ccms-plm']],
      ['ti-03-t3', 'TI-03.3', 'SolidWorks Composer', 'Direct 3D-to-manual graphics and interactive HTML5/exploded assembly generator for SolidWorks CAD.', ['solidworks-composer', 'cad-systems']],
      ['ti-03-t4', 'TI-03.4', 'Adobe Illustrator', 'Precision vector editor for leader line polish, wiring diagrams, icons, and safety decals.', ['adobe-illustrator', 'coreldraw']],
      ['ti-03-t5', 'TI-03.5', 'Adobe Photoshop', 'Raster photo cleanup, background removal, and print-calibrated grayscale preparation.', ['adobe-photoshop']],
      ['ti-03-t6', 'TI-03.6', 'Cortona3D', 'Interactive 3D maintenance manual, training, and S1000D RapidAuthor publishing environment.', ['cortona3d', 'arbortext-editor']],
      ['ti-03-t7', 'TI-03.7', 'CAD Import and Export', 'Tessellation control, coordinate orientation, hidden-line removal, and CGM/SVG/EPS output settings.', ['arbortext-isodraw', 'solidworks-composer']],
      ['ti-03-t8', 'TI-03.8', 'Vector Illustration', 'Managing stroke weights, compound paths, crisp bezier curves, and scale-independent line art.', ['arbortext-isodraw', 'adobe-illustrator']],
      ['ti-03-t9', 'TI-03.9', 'Image Preparation', 'DPI sizing, contrast tuning, and photographic callout cleanup when CAD is unavailable.', ['adobe-photoshop', 'adobe-illustrator']],
      ['ti-03-t10', 'TI-03.10', 'Illustration Publishing Workflow', 'Exporting consistent CGM, SVG, PDF, and 3D packages for DTP (InDesign) and XML (S1000D).', ['arbortext-isodraw', 'adobe-indesign', 'cortona3d']],
    ] as const).map(([id, code, title, shortIntro, tools]) =>
      makeTiTopic({
        id,
        code,
        title,
        shortIntro,
        objective: `Operate and select ${title} effectively within the illustration production pipeline.`,
        definition: `${title}: ${shortIntro}`,
        explanation: [
          'No single application handles every illustration task alone. Illustrators typically import STEP or native CAD into IsoDraw, Creo Illustrate, or SOLIDWORKS Composer for view projection and exploded ordering, then refine vector art or icons in Adobe Illustrator and integrate into InDesign or XML.',
          'Mastering import tolerances, hidden-line removal, and clean vector export formats (CGM/SVG/EPS/PDF) keeps file sizes lean and print output razor-sharp.',
        ],
        diagramKind: 'techpubs-pipeline',
        toolIds: [...tools],
        stage3: {
          mode: 'classify',
          title: 'Choose the Best Software for Each Illustration Task',
          instructions: 'Route each real-world project task to the best-fit Technical Illustration tool.',
          categories: [
            { id: 'cad-3d', label: 'IsoDraw / Creo Illustrate / Composer', description: 'Importing 3D CAD to generate exploded & associative views' },
            { id: 'vector-2d', label: 'Adobe Illustrator', description: 'Vector wiring diagrams, safety labels & line polish' },
            { id: 'raster', label: 'Adobe Photoshop', description: 'Retouching hardware photographs & background removal' },
          ],
          items: [
            { id: 'sw1', label: 'Generate an exploded gearbox view from a .stp assembly with BOM balloons', correctCategoryId: 'cad-3d', explanation: 'IsoDraw, Creo Illustrate, and Composer import 3D CAD directly for exploded callouts.' },
            { id: 'sw2', label: 'Clean up an ISO hazard decal and adjust leader line arrowheads in vector SVG', correctCategoryId: 'vector-2d', explanation: 'Adobe Illustrator excels at precision 2D vector artwork and label graphics.' },
            { id: 'sw3', label: 'Remove shop-floor clutter behind a prototype pump photograph for a QRG', correctCategoryId: 'raster', explanation: 'Adobe Photoshop handles raster photo isolation and contrast prep.' },
          ],
        },
        quizQ: {
          question: `What makes vector formats (SVG, CGM, EPS) superior to low-resolution raster screenshots for technical line illustrations?`,
          options: [
            'Vector lines remain crisp at any zoom level or print scale with small file size',
            'Vector files automatically fix wrong BOM quantities',
            'Raster images cannot show colors',
            'Vectors work without CAD or drawing software',
          ],
          correctIndex: 0,
          explanation: 'Vector paths scale cleanly from Quick Reference cards to poster diagrams without pixelation.',
        },
      })
    ),
  },

  /* -------------------------------------------------------
     TI-04: Advanced Illustration and Publishing (10 topics)
  ------------------------------------------------------- */
  {
    id: 'ti-04',
    code: 'TI-04',
    title: 'Advanced Illustration and Publishing',
    category: 'illustrator',
    pathScope: 'illustrator',
    shortDescription:
      'Execute multi-axis exploded assemblies, component spacing, callout placement, item numbering, and interactive 3D publishing.',
    learningOutcomes: [
      'Construct non-overlapping exploded assemblies reflecting exact disassembly order',
      'Design interactive 3D HTML5 / IETM views and pass final publication QC',
    ],
    estimatedMinutes: 45,
    status: 'available',
    visualKind: 'ti-advanced',
    topics: ([
      ['ti-04-t1', 'TI-04.1', 'Exploded View Creation', 'Breaking assemblies cleanly along extraction vectors without colliding silhouettes.', 'illustration-views'],
      ['ti-04-t2', 'TI-04.2', 'Assembly Relationships', 'Preserving parent-child hardware stacks (bolt -> washer -> flange -> gasket -> housing).', 'bom-structure'],
      ['ti-04-t3', 'TI-04.3', 'Component Positioning', 'Balancing explode distances and flow axes within standard manual page aspect ratios.', 'illustration-views'],
      ['ti-04-t4', 'TI-04.4', 'Callout Placement', 'Arranging numbered balloons cleanly around the perimeter in logical reading order.', 'balloons-linetypes'],
      ['ti-04-t5', 'TI-04.5', 'Item Numbering', 'Synchronizing sequential figure numbers with indented BOMs and IPC tables.', 'bom-structure'],
      ['ti-04-t6', 'TI-04.6', 'Illustration Layout', 'Applying consistent margins, frame boxes, scale bars, and multi-panel sequences.', 'uponor-blueprint'],
      ['ti-04-t7', 'TI-04.7', '3D Publishing', 'Converting simplified 3D CAD into interactive 3D PDF, HTML5, and animated work guides.', 'techpubs-pipeline'],
      ['ti-04-t8', 'TI-04.8', 'Interactive Technical Illustration', 'Linking clickable hotspots and assembly animations directly to parts lists.', 'techpubs-pipeline'],
      ['ti-04-t9', 'TI-04.9', 'Illustration Review', 'Conducting structured self-QC and SME verification against physical prototypes or CAD.', 'balloons-linetypes'],
      ['ti-04-t10', 'TI-04.10', 'Final Publication Preparation', 'Delivering verified CGM/SVG/HTML5 assets aligned with ECO revision control.', 'plm-change-flow'],
    ] as const).map(([id, code, title, shortIntro, diag]) =>
      makeTiTopic({
        id,
        code,
        title,
        shortIntro,
        objective: `Execute ${title.toLowerCase()} cleanly across complex assemblies and interactive 3D outputs.`,
        definition: `${title}: ${shortIntro}`,
        explanation: [
          'Advanced technical illustration transforms complex multi-part assemblies into immediately readable repair and spare-parts pages. Every exploded distance, alignment trace line, and clockwise balloon number guides technician hands in the exact assembly sequence.',
          'With 3D publishing tools such as Creo Illustrate, SOLIDWORKS Composer, and Cortona3D RapidAuthor, simplified assemblies can also publish directly to interactive HTML5 manuals with animated disassembly steps.',
        ],
        diagramKind: diag,
        toolIds: ['creo-illustrate', 'solidworks-composer', 'cortona3d', 'arbortext-isodraw'],
        stage3:
          id === 'ti-04-t1' || id === 'ti-04-t2'
            ? {
                mode: 'sequence',
                title: 'Sequence an Exploded Flange Assembly Order',
                instructions: 'Order the components along the extraction axis from outermost fastener back into the fixed pump housing.',
                items: [
                  { id: 'ex1', label: '1. Hex Bolt (M8 x 20) & Flat Washer (outermost fastener stack)', detail: 'First removed' },
                  { id: 'ex2', label: '2. Front Cover Flange Plate', detail: 'Outer cover' },
                  { id: 'ex3', label: '3. Elastomer Sealing Gasket / O-Ring', detail: 'Mating seal' },
                  { id: 'ex4', label: '4. Cast Main Pump Housing (stationary base)', detail: 'Base reference' },
                ],
                correctOrder: ['ex1', 'ex2', 'ex3', 'ex4'],
                successFeedback: 'Explode axis verified! Preserving physical extraction order makes reassembly unmistakable.',
              }
            : BALLOON_AUDIT_ACTIVITY,
        quizQ: {
          question: `What is the golden rule when arranging callouts and leader lines on an exploded view?`,
          options: [
            'Place balloons in logical perimeter order with non-crossing leader lines touching exact parts',
            'Cluster all numbers inside the center of the housing',
            'Use random font sizes to make important bolts bigger',
            'Skip item numbers when parts are symmetric',
          ],
          correctIndex: 0,
          explanation: 'Ordered perimeter placement and non-crossing leaders allow rapid visual scanning.',
        },
      })
    ),
  },

  /* -------------------------------------------------------
     TI-05: Industry-Specific Illustration Applications (9 topics)
  ------------------------------------------------------- */
  {
    id: 'ti-05',
    code: 'TI-05',
    title: 'Industry-Specific Illustration Applications',
    category: 'illustrator',
    pathScope: 'illustrator',
    shortDescription:
      'Adapt technical illustration standards for Automotive, Aerospace, Heavy Engineering, Agriculture, Renewable Energy, SPC/IPC, plus In-Progress tracks.',
    learningOutcomes: [
      'Adapt illustration conventions for Aerospace IPCs vs. Automotive/Heavy SPCs & WDMs',
      'Recognize upcoming In-Progress curriculum domains (Building Solutions, Oil & Gas)',
    ],
    estimatedMinutes: 35,
    status: 'available',
    visualKind: 'ti-industry',
    topics: ([
      ['ti-05-t1', 'TI-05.1', 'Automotive Illustration', 'Producing SPC exploded views, service removal sequences, and electrical WDM harness graphics.', 'available', 'uponor-blueprint'],
      ['ti-05-t2', 'TI-05.2', 'Aerospace Illustration', 'Creating ATA/S1000D CGM line figures for IPC, AMM, CMM, and Structural Repair Manuals.', 'available', 'illustration-views'],
      ['ti-05-t3', 'TI-05.3', 'Heavy Engineering', 'Illustrating hydraulic cylinders, excavator booms, crane rigging, and multi-bolt torque sequences.', 'available', 'balloons-linetypes'],
      ['ti-05-t4', 'TI-05.4', 'Agricultural Equipment', 'Visualizing tractors, harvesters, PTO drivelines, and intuitive hazard-symbol cab guides.', 'available', 'safety-hierarchy'],
      ['ti-05-t5', 'TI-05.5', 'Renewable Energy', 'Preparing turbine hub servicing graphics, inverter mounting diagrams, and high-voltage isolation views.', 'available', 'techpubs-pipeline'],
      ['ti-05-t6', 'TI-05.6', 'Building Solutions (In-Progress)', 'Curriculum status: Marked In-Progress in training matrix; PWP installation manual used as visual reference.', 'in-progress', 'uponor-blueprint'],
      ['ti-05-t7', 'TI-05.7', 'Oil and Gas (In-Progress)', 'Curriculum status: Marked In-Progress in training matrix; complete domain packages pending release.', 'in-progress', 'safety-hierarchy'],
      ['ti-05-t8', 'TI-05.8', 'Spare Parts Documentation', 'Designing SPC exploded assemblies reconciled 1:1 with procurement BOM tables and kits.', 'available', 'bom-structure'],
      ['ti-05-t9', 'TI-05.9', 'Illustrated Parts Catalogue', 'Structuring aerospace/industrial IPC figure-item breakdowns with effectivity and alternates.', 'available', 'bom-structure'],
    ] as const).map(([id, code, title, shortIntro, status, diag]) =>
      makeTiTopic({
        id,
        code,
        title,
        shortIntro,
        status,
        objective:
          status === 'in-progress'
            ? `Review the curriculum roadmap status for ${title} without fabricating unreleased sector procedures.`
            : `Apply industry conventions for ${title} to produce field-ready artwork.`,
        definition: `${title}: ${shortIntro}`,
        explanation:
          status === 'in-progress'
            ? [
                `In the official training curriculum matrix, ${title.replace(' (In-Progress)', '')} is explicitly flagged as In-Progress. Per X2-iDoc curriculum governance, complete sector procedures are NOT fabricated ahead of validated engineering packages.`,
                'However, you can practice core installation visual communication using the Wall Seal PWP structural case study in Stage 3.',
              ]
            : [
                'Different engineering sectors emphasize different visual conventions. Aerospace IPCs enforce strict S1000D/ATA line weight and CGM rules, while Automotive, Rail, Agriculture, and Heavy Engineering combine crisp SPC exploded parts with high-contrast service and electrical diagrams.',
                'Understanding each sector’s deliverable suite prevents applying an inappropriate graphic style to a regulated manual.',
              ],
        diagramKind: diag,
        toolIds: ['arbortext-isodraw', 'creo-illustrate', 'solidworks-composer', 'adobe-illustrator'],
        stage3:
          id === 'ti-05-t6' || id === 'ti-05-t1'
            ? PWP_ILLUSTRATOR_IDENTIFY_ACTIVITY
            : BALLOON_AUDIT_ACTIVITY,
        quizQ: {
          question:
            status === 'in-progress'
              ? `What is the current curriculum status of ${title.replace(' (In-Progress)', '')} in the training matrix?`
              : `Which deliverable pairs exploded line art directly with replacement part numbers for maintenance teams?`,
          options:
            status === 'in-progress'
              ? ['Marked In-Progress (displayed cleanly without fabricated domain content)', 'Replaced by consumer marketing video', 'Deprecated permanently', 'Aerospace SRM']
              : ['Spare Parts Catalogue (SPC) / Illustrated Parts Catalogue (IPC)', 'HR Offer Letter', 'Financial Balance Sheet', 'Software Release Note'],
          correctIndex: 0,
          explanation:
            status === 'in-progress'
              ? 'Building Solutions and Oil & Gas remain explicitly marked In-Progress in the supplied curriculum spreadsheet.'
              : 'SPC and IPC pair exploded views with numbered balloons and part numbers.',
        },
      })
    ),
  },
];
