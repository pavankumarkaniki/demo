import type { IdentifyActivitySpec, SequenceActivitySpec, AuditActivitySpec } from '../../types/techPubs';

/**
 * Dual-role learning lab derived from the 4-page Wall Seal PWP (Pressure Water Proof)
 * installation manual reference. Supplier branding is intentionally omitted and
 * values are studied purely as a technical communication & visual structure reference.
 */
export interface PwpPageStudy {
  pageNumber: 1 | 2 | 3 | 4;
  title: string;
  visualElements: string[];
  authoringElements: string[];
  illustratorTakeaway: string;
  authorTakeaway: string;
}

export const PWP_PAGE_STUDY: PwpPageStudy[] = [
  {
    pageNumber: 1,
    title: 'Page 1 — Product Identification & Component Views',
    visualElements: [
      'Component variant comparison (Seal Assembly A vs. Seal Assembly B)',
      'Cutaway wall-penetration isometric view showing corrugated casing inside wall sleeve',
      'Red callout leaders linking assembled rings to isolated component detail views',
      'Crossed-out red prohibition panel showing incorrect un-gasketed / mismatched sleeve pairing',
    ],
    authoringElements: [
      'Concise product title identifying Pressure Water Proof (PWP) application',
      'Standardized graphical pictograms (assembly fit arrows + read-manual icon)',
      'Zero prose clutter on cover — visual orientation immediately separates valid vs. invalid fit',
    ],
    illustratorTakeaway: 'Pairs an in-context wall penetration assembly view with isolated component variants and an explicit X-marked anti-pattern.',
    authorTakeaway: 'Uses international read-manual and assembly-fit pictograms so language-independent identification succeeds on page 1.',
  },
  {
    pageNumber: 2,
    title: 'Page 2 — Application Context, Dimensional Table & Initial Preparation',
    visualElements: [
      'System context diagram routing insulated pipe between buildings',
      'Pipe outer diameter dimension callout ("d") with opposing measurement arrows',
      'Numbered visual sequence panels 1 → 2 → 3 (insert seal unit, brush two-part resin & hardener onto bore, seat wall sleeve)',
      'Detail zoom bubble on resin + hardener containers with legible label orientation',
    ],
    authoringElements: [
      'Operating pressure limit threshold notice (! gauge icon: d ≤ 200 mm -> 0.5 bar; d = 250 mm -> 0.3 bar)',
      'Structured two-column specification table pairing pipe diameter d [mm] with core bore diameter di [mm]',
      'Numbered step markers (1, 2, 3) driving clear reading order without paragraphs',
    ],
    illustratorTakeaway: 'Combines high-level site context with micro zoom callouts so installers recognize both overall routing and chemical prep.',
    authorTakeaway: 'Moves critical pressure thresholds and bore sizing into scannable icon+table blocks rather than burying tolerances in prose.',
  },
  {
    pageNumber: 3,
    title: 'Page 3 — Installation Variants, Cutting Sequence & Alignment Check',
    visualElements: [
      'Three wall/slab orientation options labeled A, B, C at top of sheet',
      'Steps 1–6 showing measure ("X mm"), mark sleeve, clean surface ("H2O"), cut with saw/disc, flush alignment check (Checkmark vs. X), and final sleeve insertion',
      'PPE warning triangles & dust-mask / eye-protection pictograms placed directly inside Step 4 cutting panel',
      'Three-column dimensional graphic header showing d, do (outer sleeve), and di (bore) with exact arrow geometry',
    ],
    authoringElements: [
      'Explicit visual condition rating (0.5 bar pressure seal indicator)',
      'Unified tabular specification matrix linking d [mm], do [mm], and di [mm]',
      'Immediate safety hazard & PPE alert positioned at the cutting action step',
    ],
    illustratorTakeaway: 'Communicates pass/fail alignment purely through bold Checkmark vs. X panels and directional insertion arrows.',
    authorTakeaway: 'Places hazard and PPE symbols at the exact hazardous step (Step 4 cutting) and separates variant paths cleanly (6A vs. 6B).',
  },
  {
    pageNumber: 4,
    title: 'Page 4 — Final Assembly, Perpendicular Alignment & Torque Tightening',
    visualElements: [
      'Step 1 UV/sunlight-exposure callout + zoom check verifying seal ring flush seating (Checkmark vs. X)',
      'Step 2 perpendicular alignment indicator (90° right-angle check + OK?)',
      'Step 3 wrench ("M") torque sequence with circular star-pattern tightening ring and repeat pass indicator ("x 2-3")',
      'Clock icon ("+ 1xM > 0.5 h") indicating re-torque waiting interval, followed by Step 5 backfill completion view',
    ],
    authoringElements: [
      'Maximum torque specification block (! Mmax = 5 Nm for M6; Mmax = 8 Nm for M8)',
      'Sequential verification checkpoints: seating -> 90° alignment -> multi-pass torque -> 0.5 h re-torque -> backfill',
      'Clear revision & document control footer (document ID, revision/date code, manufacturer metadata)',
    ],
    illustratorTakeaway: 'Translates invisible mechanical constraints (90° angle, bolt tightening sequence, torque direction) into unambiguous graphic symbols.',
    authorTakeaway: 'Captures exact fastener torque limits (M6 vs. M8) and time-dependent re-torque rules (> 0.5 h) with zero ambiguity.',
  },
];

export const PWP_ILLUSTRATOR_IDENTIFY_ACTIVITY: IdentifyActivitySpec = {
  mode: 'identify',
  title: 'Wall Seal PWP — Technical Illustrator Visual Communication Lab',
  instructions:
    'Inspect the 4-page Wall Seal PWP installation reference and identify how each engineering visual element communicates assembly, alignment, and safety without relying on paragraphs.',
  visualContext: 'exploded-seal',
  targets: [
    {
      id: 'pwp-id-1',
      calloutNumber: '01',
      prompt: 'On Page 1, why does the illustrator place two isolated ring assemblies (A and B) in a callout frame above the cutaway wall view?',
      options: [
        'To fill blank white space on the cover page',
        'To show component variants and link them directly to their installed location inside the wall sleeve',
        'To replace the dimensional table on Page 2',
      ],
      correctOption: 'To show component variants and link them directly to their installed location inside the wall sleeve',
      explanation: 'Pairing an in-context cutaway assembly with isolated variant callouts lets technicians identify parts and match variants immediately.',
    },
    {
      id: 'pwp-id-2',
      calloutNumber: '02',
      prompt: 'In Page 3 Step 5 and Page 4 Step 1, how does the illustration communicate acceptable vs. defective sleeve/seal seating without text?',
      options: [
        'By adding a 120-word paragraph beneath the drawing',
        'Using zoomed detail callouts paired with large Checkmark (valid) and X (invalid) pass/fail symbols',
        'By changing the entire manual into a perspective marketing render',
      ],
      correctOption: 'Using zoomed detail callouts paired with large Checkmark (valid) and X (invalid) pass/fail symbols',
      explanation: 'Zoom detail views isolate critical seating edges, and Checkmark/X indicators eliminate language barriers.',
    },
    {
      id: 'pwp-id-3',
      calloutNumber: '03',
      prompt: 'What visual cue on Page 4 communicates that the pipe must enter the wall seal perpendicularly before tightening?',
      options: [
        'A 90° right-angle bracket symbol paired with an "OK?" check icon',
        'A two-part resin brush icon from Page 2',
        'A dust mask icon from Page 3',
      ],
      correctOption: 'A 90° right-angle bracket symbol paired with an "OK?" check icon',
      explanation: 'Engineering symbols like the 90° square icon convey geometric tolerances concisely across international markets.',
    },
    {
      id: 'pwp-id-4',
      calloutNumber: '04',
      prompt: 'On Page 4 Step 3, what does the numbered circular arrow diagram beneath the wrench ("M") illustrate?',
      options: [
        'The chemical mixing time for epoxy resin',
        'The alternating/progressive tightening order and repeat passes (x 2-3) around the compression bolts',
        'The outer diameter of the corrugated pipe',
      ],
      correctOption: 'The alternating/progressive tightening order and repeat passes (x 2-3) around the compression bolts',
      explanation: 'Showing the ring face with directional arrows prevents uneven gasket compression during bolt tightening.',
    },
  ],
};

export const PWP_AUTHOR_SEQUENCE_ACTIVITY: SequenceActivitySpec = {
  mode: 'sequence',
  title: 'Wall Seal PWP — Technical Author Procedural Sequencing Lab',
  instructions:
    'Convert the visual sequence from Pages 2–4 of the Wall Seal PWP reference into an imperative, safety-first written installation procedure for an Installation Manual.',
  items: [
    {
      id: 'pwp-step-prep',
      label: '1. Verify bore sizing (d / di) and coat sleeve bore with mixed two-part resin & hardener',
      detail: 'Page 2: Confirm operating pressure & bore dimensions, then prepare wall opening.',
    },
    {
      id: 'pwp-step-cut',
      label: '2. Mark overhang (X mm), clean with water, put on eye/dust PPE, and cut sleeve flush',
      detail: 'Page 3: Includes mandatory cutting hazard warning & PPE before cutting.',
    },
    {
      id: 'pwp-step-align',
      label: '3. Seat seal assembly flush inside sleeve and verify 90° pipe alignment',
      detail: 'Page 4 Steps 1–2: Confirm flush engagement and perpendicular pipe entry.',
    },
    {
      id: 'pwp-step-torque',
      label: '4. Tighten fasteners evenly in 2–3 passes within Mmax limits, then re-torque after > 0.5 h',
      detail: 'Page 4 Step 3: Mmax = 5 Nm (M6) or 8 Nm (M8); wait > 0.5 h before final pass and backfill.',
    },
  ],
  correctOrder: ['pwp-step-prep', 'pwp-step-cut', 'pwp-step-align', 'pwp-step-torque'],
  successFeedback:
    'Procedure verified! Notice how tolerances, PPE warnings, alignment checks, and torque limits are placed in strict chronological sequence.',
};

export const PWP_AUTHOR_AUDIT_ACTIVITY: AuditActivitySpec = {
  mode: 'audit',
  title: 'Wall Seal PWP — Author Safety & Specification Audit',
  instructions:
    'Inspect this draft Installation Manual snippet inspired by the Wall Seal PWP structure. Flag the lines that contain safety placement errors, missing units, or vague wording.',
  artifactTitle: 'Draft Installation Section — Wall Seal PWP Reference',
  artifactLines: [
    {
      id: 'line-1',
      label: 'Spec Table Ref',
      content: 'Verify pipe outer diameter (d = 140 mm) matches core bore diameter (di = 200 mm) before installation.',
      hasIssue: false,
      fixSuggestion: 'Compliant: uses exact symbols and units [mm] matching the specification table.',
    },
    {
      id: 'line-2',
      label: 'Cutting Step',
      content: 'Cut the wall sleeve using a rotary saw. Make sure you wear a dust mask after you finish cutting.',
      hasIssue: true,
      issueType: 'Late Safety Warning / Vague Language',
      fixSuggestion: 'Place the PPE & hazard WARNING BEFORE the cutting step: "WARNING: Wear safety glasses and a dust mask before cutting the sleeve."',
    },
    {
      id: 'line-3',
      label: 'Alignment Check',
      content: 'Verify that the pipe enters the seal assembly at a 90° angle before tightening bolts.',
      hasIssue: false,
      fixSuggestion: 'Compliant: clear active-voice verification step with measurable angle.',
    },
    {
      id: 'line-4',
      label: 'Torque Step',
      content: 'Tighten the M6 and M8 bolts really tightly so water cannot leak in.',
      hasIssue: true,
      issueType: 'Missing Engineering Torque Limit',
      fixSuggestion: 'Specify exact engineering limits and sequence: "Tighten fasteners in 2–3 passes without exceeding Mmax = 5 Nm (M6) or 8 Nm (M8); re-tighten once after > 0.5 h."',
    },
  ],
};
