import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const baseUrl = process.env.DIRECTUS_URL ?? 'http://localhost:8055';
const adminEmail = process.env.DIRECTUS_ADMIN_EMAIL ?? 'admin@x2idoc.com';
const adminPassword = process.env.DIRECTUS_ADMIN_PASSWORD;
const workspaceRoot = path.resolve(import.meta.dirname, '..', '..');

if (!adminPassword) throw new Error('DIRECTUS_ADMIN_PASSWORD is required.');

let accessToken = '';

async function request(route, options = {}) {
  const headers = new Headers(options.headers ?? {});
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${baseUrl}${route}`, {
    ...options,
    headers,
    body: options.body && !(options.body instanceof FormData) ? JSON.stringify(options.body) : options.body,
  });
  if (!response.ok) throw new Error(`${options.method ?? 'GET'} ${route} failed (${response.status}): ${await response.text()}`);
  return response.status === 204 ? null : response.json();
}

const login = await request('/auth/login', {
  method: 'POST',
  body: { email: adminEmail, password: adminPassword },
});
accessToken = login.data.access_token;

async function firstItem(collection, field, value) {
  const query = new URLSearchParams({ [`filter[${field}][_eq]`]: String(value), limit: '1' });
  return (await request(`/items/${collection}?${query}`)).data[0] ?? null;
}

async function upsertItem(collection, keyField, keyValue, body) {
  const existing = await firstItem(collection, keyField, keyValue);
  if (existing) {
    const updated = await request(`/items/${collection}/${existing.id}`, { method: 'PATCH', body });
    console.log(`Updated ${collection}: ${keyValue}`);
    return updated.data;
  }
  const created = await request(`/items/${collection}`, { method: 'POST', body });
  console.log(`Created ${collection}: ${keyValue}`);
  return created.data;
}

async function ensureFolder(name, parent = null) {
  const result = await request(`/folders?${new URLSearchParams({ 'filter[name][_eq]': name, limit: '100' })}`);
  const existing = result.data.find((folder) => (folder.parent ?? null) === parent);
  if (existing) return existing;
  return (await request('/folders', { method: 'POST', body: { name, parent } })).data;
}

async function ensureFile(asset, folderId) {
  const uploadAsset = await prepareUploadAsset(asset);
  const query = new URLSearchParams({
    'filter[filename_download][_eq]': uploadAsset.filename,
    'filter[folder][_eq]': folderId,
    limit: '1',
  });
  const existing = (await request(`/files?${query}`)).data[0];
  if (existing) return existing;

  const form = new FormData();
  form.append('folder', folderId);
  form.append('title', asset.title);
  form.append('description', asset.description);
  form.append('file', new Blob([uploadAsset.buffer], { type: uploadAsset.mimeType }), uploadAsset.filename);
  const uploaded = await request('/files', { method: 'POST', body: form });
  console.log(`Uploaded: ${uploadAsset.filename}`);
  return uploaded.data;
}

function decodeXmlText(value) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function extractReadableXml(xml) {
  const matches = [...xml.matchAll(/<(?:techName|infoName|title|para|simplePara|warningAndCautionPara|listItemTerm)[^>]*>([\s\S]*?)<\/(?:techName|infoName|title|para|simplePara|warningAndCautionPara|listItemTerm)>/gi)];
  const paragraphs = matches
    .map((match) => decodeXmlText(match[1]))
    .filter((text, index, values) => text.length > 1 && values.indexOf(text) === index);
  return paragraphs.slice(0, 80);
}

async function prepareUploadAsset(asset) {
  const buffer = await fs.readFile(path.join(workspaceRoot, asset.relativePath));
  if (asset.mimeType !== 'application/xml') {
    return { buffer, filename: asset.filename, mimeType: asset.mimeType };
  }

  const paragraphs = extractReadableXml(buffer.toString('utf8'));
  const identifier = asset.filename.replace(/\.xml$/i, '');
  const content = paragraphs.length
    ? paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('\n')
    : '<p>No readable narrative content was found in this source.</p>';
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(asset.title)}</title><style>body{margin:0;background:#f5f7fb;color:#10213d;font:16px/1.65 Arial,sans-serif}main{max-width:920px;margin:40px auto;padding:40px;background:#fff;border:1px solid #dbe3ef;border-radius:16px}small{color:#7c3aed;font-weight:700;letter-spacing:.08em}h1{line-height:1.2}p{margin:1em 0}.meta{padding:14px 18px;background:#f3e8ff;border-radius:10px;color:#4c1d95}</style></head>
<body><main><small>CONTROLLED S1000D EVIDENCE</small><h1>${escapeHtml(asset.title)}</h1>
<p class="meta"><strong>Data module:</strong> ${escapeHtml(identifier)}<br><strong>Revision:</strong> ${escapeHtml(asset.revision ?? '—')}</p>
<p>${escapeHtml(asset.description)}</p><hr>${content}</main></body></html>`;
  return {
    buffer: Buffer.from(html, 'utf8'),
    filename: asset.filename.replace(/\.xml$/i, '.html'),
    mimeType: 'text/html',
  };
}

const moduleItem = await firstItem('learning_modules', 'code', 'MOD-01');
if (!moduleItem) throw new Error('MOD-01 is missing. Run setup-module-one.ps1 first.');

await request(`/items/learning_modules/${moduleItem.id}`, {
  method: 'PATCH',
  body: {
    slug: 'introduction-to-technical-publication',
    summary: 'A story-led investigation that begins with an unsafe bicycle brake and transfers the same information problem to a controlled centrifugal-pump handover.',
    estimated_minutes: 40,
    version: '0.2',
    status: 'published',
  },
});

const stageDefinitions = [
  {
    code: 'MOD-01-STG-01', title: 'The bicycle is not safe to ride', eyebrow: 'A familiar safety problem',
    introduction: 'You are leaving for college when the front brake feels unsafe. Decide what information you need before riding or attempting maintenance.',
    experience_type: 'story', estimated_minutes: 5,
  },
  {
    code: 'MOD-01-STG-02', title: 'One bicycle, different information', eyebrow: 'People need different publications',
    introduction: 'Connect the rider, maintenance technician, parts team and documentation professional with the controlled information each one needs.',
    experience_type: 'matching', estimated_minutes: 5,
  },
  {
    code: 'MOD-01-STG-03', title: 'From bicycle to engineering products', eyebrow: 'Beyond the CAD model',
    introduction: 'Transfer the bicycle information problem to centrifugal pump X2-PMP-1000 and investigate the engineering evidence prepared for handover.',
    experience_type: 'evidence-investigation', estimated_minutes: 6,
  },
  {
    code: 'MOD-01-STG-04', title: 'Can geometry answer the inspection question?', eyebrow: 'Serviceability decision',
    introduction: 'Locate X2-PMP-003 Impeller and discover the safety conditions, tools, limits and disposition rules that geometry cannot communicate.',
    experience_type: '3d-inspection', estimated_minutes: 6,
  },
  {
    code: 'MOD-01-STG-05', title: 'Control the information', eyebrow: 'Documentation lifecycle',
    introduction: 'Process an engineering change through authoring, technical review, approval, publication and revision control.',
    experience_type: 'sequence', estimated_minutes: 6,
  },
  {
    code: 'MOD-01-STG-06', title: 'Discover the profession', eyebrow: 'Industry and career discovery',
    introduction: 'Explore where technical publications operate, then complete short Technical Writer and Technical Illustrator work samples.',
    experience_type: 'career-discovery', estimated_minutes: 6,
  },
  {
    code: 'MOD-01-STG-07', title: 'Complete the product handover', eyebrow: 'Final release challenge',
    introduction: 'Assemble the minimum controlled information package and decide whether the product is ready for its users.',
    experience_type: 'final-challenge', estimated_minutes: 6,
  },
];

const stages = {};
for (const [index, definition] of stageDefinitions.entries()) {
  const stage = await firstItem('module_stages', 'code', definition.code);
  if (!stage) throw new Error(`Missing stage: ${definition.code}`);
  const updated = await request(`/items/module_stages/${stage.id}`, {
    method: 'PATCH',
    body: { ...definition, stage_number: index + 1, sort_order: index + 1, status: 'published' },
  });
  stages[definition.code] = updated.data;
}

const sourceRoot = 'S1000D Issue 6/S1000D Issue 6 Bike Sample Data Set/Bike Data Set for Release number 6 R2';
const sources = [
  {
    assetCode: 'S1000D-BIKE-ILLUSTRATION', stage: 'MOD-01-STG-01', title: 'Mountain Bicycle Technical Illustration',
    assetType: 'image', filename: 'ICN-C0419-S1000D0360-001-01.PNG', relativePath: `${sourceRoot}/ICN-C0419-S1000D0360-001-01.PNG`,
    mimeType: 'image/png', revision: 'Issue 6 sample', sortOrder: 1,
    description: 'Official S1000D Bike Sample illustration used as the learner-facing product visual.',
  },
  {
    assetCode: 'S1000D-BIKE-ILLUSTRATION-SVG', stage: 'MOD-01-STG-01', title: 'Mountain Bicycle Scalable Illustration',
    assetType: 'image', filename: 'ICN-C0419-S1000D0360-001-01.SVG', relativePath: `${sourceRoot}/ICN-C0419-S1000D0360-001-01.SVG`,
    mimeType: 'image/svg+xml', revision: 'Issue 6 sample', sortOrder: 2,
    description: 'Scalable official S1000D Bike Sample illustration retained for responsive and hotspot use.',
  },
  {
    assetCode: 'S1000D-BIKE-DESCRIPTION', stage: 'MOD-01-STG-01', title: 'Bicycle — Description of how it is made',
    assetType: 'procedure', filename: 'DMC-S1000DBIKE-AAA-D00-00-00-00AA-041A-A_012-00_EN-US.XML',
    relativePath: `${sourceRoot}/DMC-S1000DBIKE-AAA-D00-00-00-00AA-041A-A_012-00_EN-US.XML`, mimeType: 'application/xml', revision: '012-00', sortOrder: 3,
    description: 'Controlled descriptive data module introducing the bicycle and its maintainable components.',
  },
  {
    assetCode: 'S1000D-BIKE-PREOP', stage: 'MOD-01-STG-01', title: 'Bicycle — Pre-operation procedures',
    assetType: 'procedure', filename: 'DMC-S1000DBIKE-AAA-D00-00-00-00AA-121A-A_011-00_EN-US.XML',
    relativePath: `${sourceRoot}/DMC-S1000DBIKE-AAA-D00-00-00-00AA-121A-A_011-00_EN-US.XML`, mimeType: 'application/xml', revision: '011-00', sortOrder: 4,
    description: 'Controlled pre-operation data module containing brake-condition checks.',
  },
  {
    assetCode: 'S1000D-BRAKE-DESCRIPTION', stage: 'MOD-01-STG-02', title: 'Brake system — Description of how it is made',
    assetType: 'procedure', filename: 'DMC-S1000DBIKE-AAA-DA1-00-00-00AA-041A-A_010-00_EN-US.XML',
    relativePath: `${sourceRoot}/DMC-S1000DBIKE-AAA-DA1-00-00-00AA-041A-A_010-00_EN-US.XML`, mimeType: 'application/xml', revision: '010-00', sortOrder: 1,
    description: 'Controlled description identifying the brake lever, cable, arms, clamps and pads.',
  },
  {
    assetCode: 'S1000D-BRAKE-TEST', stage: 'MOD-01-STG-02', title: 'Brake system — Manual test',
    assetType: 'procedure', filename: 'DMC-S1000DBIKE-AAA-DA1-00-00-00AA-341A-A_010-00_EN-US.XML',
    relativePath: `${sourceRoot}/DMC-S1000DBIKE-AAA-DA1-00-00-00AA-341A-A_010-00_EN-US.XML`, mimeType: 'application/xml', revision: '010-00', sortOrder: 2,
    description: 'Controlled manual test used by a maintainer to verify brake-system operation.',
  },
  {
    assetCode: 'S1000D-BRAKE-PADS-CLEAN', stage: 'MOD-01-STG-02', title: 'Brake pads — Clean with rubbing alcohol',
    assetType: 'procedure', filename: 'DMC-S1000DBIKE-AAA-DA1-10-00-00AA-251A-A_010-00_EN-US.XML',
    relativePath: `${sourceRoot}/DMC-S1000DBIKE-AAA-DA1-10-00-00AA-251A-A_010-00_EN-US.XML`, mimeType: 'application/xml', revision: '010-00', sortOrder: 3,
    description: 'Controlled maintenance procedure showing why a task needs approved materials and steps.',
  },
  {
    assetCode: 'S1000D-FRONT-BRAKE-REMOVE', stage: 'MOD-01-STG-02', title: 'Front brake — Remove procedure',
    assetType: 'procedure', filename: 'DMC-S1000DBIKE-AAA-DA1-20-00-00AA-520A-A_004-00_EN-US.XML',
    relativePath: `${sourceRoot}/DMC-S1000DBIKE-AAA-DA1-20-00-00AA-520A-A_004-00_EN-US.XML`, mimeType: 'application/xml', revision: '004-00', sortOrder: 4,
    description: 'Controlled component-removal procedure for the front brake.',
  },
  {
    assetCode: 'S1000D-FRONT-BRAKE-INSTALL', stage: 'MOD-01-STG-02', title: 'Front brake — Install procedure',
    assetType: 'procedure', filename: 'DMC-S1000DBIKE-AAA-DA1-20-00-00AA-720A-A_004-00_EN-US.XML',
    relativePath: `${sourceRoot}/DMC-S1000DBIKE-AAA-DA1-20-00-00AA-720A-A_004-00_EN-US.XML`, mimeType: 'application/xml', revision: '004-00', sortOrder: 5,
    description: 'Controlled installation procedure exposing prerequisites and approved task sequence.',
  },
  {
    assetCode: 'S1000D-BIKE-IPD', stage: 'MOD-01-STG-02', title: 'Bicycle — Illustrated Parts Data',
    assetType: 'bom', filename: 'DMC-S1000DBIKE-AAA-D00-00-00-01AA-941A-D_010-00_EN-US.XML',
    relativePath: `${sourceRoot}/DMC-S1000DBIKE-AAA-D00-00-00-01AA-941A-D_010-00_EN-US.XML`, mimeType: 'application/xml', revision: '010-00', sortOrder: 6,
    description: 'Controlled illustrated-parts data used to identify and support replacement components.',
  },
  {
    assetCode: 'S1000D-BIKE-PM', stage: 'MOD-01-STG-05', title: 'Publication for all BIKE data modules',
    assetType: 'procedure', filename: 'PMC-S1000DBIKE-B6865-EPWG1-00_005-00_EN-US.XML',
    relativePath: `${sourceRoot}/PMC-S1000DBIKE-B6865-EPWG1-00_005-00_EN-US.XML`, mimeType: 'application/xml', revision: '005-00', sortOrder: 1,
    description: 'Publication module demonstrating how controlled data modules are assembled into a deliverable publication.',
  },
];

const rootFolder = await ensureFolder('Module-01');
const bikeFolder = await ensureFolder('S1000D-Bike', rootFolder.id);

for (const source of sources) {
  const file = await ensureFile(source, bikeFolder.id);
  await upsertItem('engineering_assets', 'asset_code', source.assetCode, {
    stage: stages[source.stage].id,
    asset_code: source.assetCode,
    title: source.title,
    asset_type: source.assetType,
    file: file.id,
    revision: source.revision,
    part_number: source.assetCode.startsWith('S1000D-BRAKE') ? 'Bicycle brake system' : 'S1000D Bike Sample',
    is_simulated: false,
    description: source.description,
    sort_order: source.sortOrder,
  });
}

const stageConfigurations = {
  bikeStory: {
    sourceAsset: 'S1000D-BIKE-ILLUSTRATION-SVG', scenario: 'front-brake-safety',
    evidence: [
      { id: 'description', title: 'Brake-system description', code: '041A', finding: 'Identifies the brake lever, cable, arms, clamps and brake pads.', icon: 'search', assetCode: 'S1000D-BRAKE-DESCRIPTION' },
      { id: 'pre-operation', title: 'Pre-operation procedure', code: '121A', finding: 'Requires the brake condition and brake-pad condition to be examined before use.', icon: 'safety', assetCode: 'S1000D-BIKE-PREOP' },
      { id: 'manual-test', title: 'Brake-system manual test', code: '341A', finding: 'Provides the controlled action used to verify whether the brake responds correctly.', icon: 'tool', assetCode: 'S1000D-BRAKE-TEST' },
    ],
    messages: {
      initial: 'Choose the safe first action to unlock the bicycle hotspots.',
      hotspotPrompt: 'Inspect all numbered brake hotspots before opening the controlled evidence.',
      concept: 'The bicycle is the product. Technical documentation is the information layer that enables its user.',
    },
  },
  peopleDocuments: {
    stakeholders: [
      { id: 'rider', name: 'Rider', request: 'Check whether the bicycle is safe before use', document: 'Pre-operation Procedure', icon: 'users' },
      { id: 'technician', name: 'Maintenance Technician', request: 'Test, remove and install the front brake correctly', document: 'Maintenance Procedure', icon: 'wrench' },
      { id: 'parts', name: 'Parts Team', request: 'Identify the correct replacement component', document: 'Illustrated Parts Data', icon: 'parts' },
      { id: 'documentation', name: 'Documentation Professional', request: 'Organize approved source data for every user', document: 'Controlled Publication Module', icon: 'document' },
    ],
    initialFeedback: 'Select a stakeholder, then issue the publication that answers the work request.',
  },
  beyondCad: {
    productCode: 'X2-PMP-1000', modelAssetCode: 'X2-PMP-1000-3D',
    sources: [
      { id: 'cad', label: '3D CAD model', icon: 'box', provides: 'Pump geometry, named components and assembly relationships', missing: 'Operating tasks, warnings and approved procedures', assetCode: 'X2-PMP-1000-3D' },
      { id: 'drawing', label: 'General arrangement drawing', icon: 'drawing', provides: 'Overall dimensions, interfaces and approved product arrangement', missing: 'Internal inspection criteria and a user-focused work sequence', assetCode: 'X2-PMP-1000-GA-REV-A' },
      { id: 'bom', label: 'Controlled BOM', icon: 'spreadsheet', provides: 'Item numbers, part numbers, quantities and product structure', missing: 'Visual identification and removal or replacement instructions', assetCode: 'X2-PMP-1000-BOM-REV-A' },
      { id: 'test', label: 'Simulated test report', icon: 'report', provides: 'Measured performance and approved acceptance limits', missing: 'Warnings and usable operating or maintenance instructions', assetCode: 'X2-PMP-1000-TEST-REV-A' },
    ],
    initialLog: 'Design has approved pump X2-PMP-1000. Inspect every engineering source before deciding whether it is ready for handover.',
    successLog: 'Correct. Engineering evidence defines the product, but technical documentation transforms it into information that people can safely use.',
    conceptTitle: 'Engineering data defines the product. Documentation enables the user.',
    conceptBody: 'Technical documentation organizes engineering evidence into clear, accurate and controlled information for operating, inspecting, maintaining and supporting a product safely.',
  },
  inspection: {
    productCode: 'X2-PMP-1000', targetPartNumber: 'X2-PMP-003', targetName: 'Impeller', modelAssetCode: 'X2-PMP-1000-3D',
    drawingAssetCode: 'X2-PMP-003-INSPECTION-REV-A', procedureAssetCode: 'X2-PMP-1000-OMP-REV-A',
    initialFeedback: 'Open the impeller access view, select X2-PMP-003, then attempt to determine whether it is serviceable.',
    blockedFeedback: 'INSPECTION BLOCKED: The model shows geometry, but it provides no safety condition, measurement location, tool, tolerance or disposition rule.',
  },
  lifecycle: {
    steps: ['Requirements', 'Engineering data', 'Planning', 'Writing and illustration', 'Technical review', 'Customer comments', 'Revision', 'Approval', 'Publishing', 'Maintenance and updates'],
    qualityChecks: ['Accurate', 'Complete', 'Clear', 'Consistent', 'User-focused', 'Safe', 'Current revision'],
    change: {
      title: 'The X2-PMP-003 impeller wear limit changed from 0.50 mm to 0.40 mm',
      description: 'The inspection drawing, maintenance procedure, test criteria and revision record may be affected. Choose the controlled response.',
      options: [
        { id: 'publish', label: 'Publish the previously reviewed manual', correct: false },
        { id: 'note', label: 'Attach an uncontrolled designer note', correct: false },
        { id: 'impact', label: 'Assess impact, revise, review and approve', correct: true },
      ],
    },
    initialFeedback: 'Build the documentation lifecycle in the order that controlled information moves from requirement to maintenance.',
  },
  career: {
    sectors: [
      { id: 'automotive', name: 'Automotive', challenge: 'EV owners and technicians need safe operating, charging and service information.', contribution: 'Owner and service documentation', alternatives: ['Patient operating protocol', 'Naval configuration data'], icon: 'car' },
      { id: 'aerospace', name: 'Aerospace', challenge: 'Aircraft must remain airworthy across thousands of controlled maintenance tasks.', contribution: 'Aircraft maintenance information', alternatives: ['Consumer quick-start leaflet', 'Construction site plan'], icon: 'plane' },
      { id: 'heavy', name: 'Heavy Engineering', challenge: 'Excavator operators need safe use, inspection and parts support in harsh environments.', contribution: 'Operator, maintenance and parts information', alternatives: ['Software API guide', 'Medical imaging protocol'], icon: 'hardhat' },
      { id: 'agriculture', name: 'Agriculture', challenge: 'A tractor owner must operate attachments and follow seasonal maintenance correctly.', contribution: 'Operator manual and maintenance schedule', alternatives: ['Aircraft wiring manual', 'Hospital compliance record'], icon: 'tractor' },
      { id: 'medical', name: 'Medical', challenge: 'MRI personnel require controlled operation, safety and servicing information.', contribution: 'Medical equipment instructions for use', alternatives: ['Vehicle parts catalogue', 'Marine overhaul card'], icon: 'medical' },
      { id: 'oil-gas', name: 'Oil & Gas', challenge: 'Field technicians must isolate pump and valve faults in a hazardous environment.', contribution: 'Safety and fault-isolation procedures', alternatives: ['Consumer product brochure', 'Aircraft passenger guide'], icon: 'factory' },
      { id: 'marine', name: 'Marine', challenge: 'Ship crews require configuration-specific operation and planned maintenance data.', contribution: 'Marine operation and maintenance information', alternatives: ['EV charging guide', 'Building sales brochure'], icon: 'ship' },
      { id: 'renewable', name: 'Renewable Energy', challenge: 'Remote teams must inspect and restore wind-turbine performance safely.', contribution: 'Interactive service and fault information', alternatives: ['Patient user leaflet', 'Automotive warranty advert'], icon: 'leaf' },
      { id: 'construction', name: 'Construction', challenge: 'Site teams must install, operate and inspect building equipment correctly.', contribution: 'Installation and inspection instructions', alternatives: ['Aircraft parts catalogue', 'Mobile application help'], icon: 'hardhat' },
      { id: 'electronics', name: 'Electronics', challenge: 'Consumers need to set up, use and troubleshoot an electronic product.', contribution: 'Quick-start and user documentation', alternatives: ['Heavy-equipment overhaul manual', 'Oil-field isolation plan'], icon: 'cpu' },
    ],
    fitQuestions: [
      { text: 'A centrifugal pump assembly arrives. Which first task would you choose?', options: [{ label: 'Study the CAD and choose the clearest technical view', role: 'Technical Illustrator' }, { label: 'Interview the engineer and explain how the pump operates', role: 'Technical Writer' }] },
      { text: 'A technician misunderstood a removal task. How would you improve it?', options: [{ label: 'Create an exploded view with balloons and callouts', role: 'Technical Illustrator' }, { label: 'Rewrite the steps, warning and tool requirements', role: 'Technical Writer' }] },
      { text: 'Which engineering evidence would you rather transform?', options: [{ label: 'CAD models, drawings and Bills of Materials into visuals', role: 'Technical Illustrator' }, { label: 'Specifications, test reports and engineering notes into instructions', role: 'Technical Writer' }] },
      { text: 'Which quality problem would you prefer to solve?', options: [{ label: 'A section view hides the feature the technician needs', role: 'Technical Illustrator' }, { label: 'A procedure uses ambiguous language and inconsistent terms', role: 'Technical Writer' }] },
      { text: 'Choose the final output you would most like to produce.', options: [{ label: 'A controlled interactive technical illustration', role: 'Technical Illustrator' }, { label: 'A clear, safe and user-focused maintenance procedure', role: 'Technical Writer' }] },
    ],
  },
  handover: {
    items: [
      { id: 'users', label: 'Defined product users', correct: true, icon: 'users' }, { id: 'operation', label: 'Operating instructions', correct: true, icon: 'book' },
      { id: 'maintenance', label: 'Maintenance procedures', correct: true, icon: 'wrench' }, { id: 'safety', label: 'Warnings and safety conditions', correct: true, icon: 'safety' },
      { id: 'parts', label: 'Illustrated parts information', correct: true, icon: 'parts' }, { id: 'limits', label: 'Inspection limits and decisions', correct: true, icon: 'gauge' },
      { id: 'manufacturing', label: 'Manufacturing work instructions', correct: true, icon: 'hardhat' }, { id: 'electrical', label: 'Electrical and wiring information', correct: true, icon: 'electrical' },
      { id: 'engineering', label: 'Approved engineering source data', correct: true, icon: 'engineering' }, { id: 'approval', label: 'Technical review and approval record', correct: true, icon: 'approval' },
      { id: 'render', label: 'Marketing-quality product render', correct: false, icon: 'render' }, { id: 'notes', label: 'Designer uncontrolled notes', correct: false, icon: 'document' },
      { id: 'price', label: 'Component purchase prices', correct: false, icon: 'price' },
    ],
    initialFeedback: 'Assemble the minimum controlled package needed to release pump X2-PMP-1000 to its users.',
    successFeedback: 'Product handover approved. Operators, maintainers and support teams now have controlled, usable information.',
    outcome: 'Technical documentation transforms complex engineering data into clear, accurate, controlled and user-focused information for every person who works with a product.',
  },
};

const blocks = [
  ['MOD-01-BLK-01-SCENE', 'MOD-01-STG-01', 'story-scene', 'Your front brake feels unsafe', 'You are about to leave for college. The bicycle looks complete, but the front brake does not respond normally.', 'Choose the safest first action.', 1, stageConfigurations.bikeStory],
  ['MOD-01-BLK-01-REVEAL', 'MOD-01-STG-01', 'concept-reveal', 'A product cannot explain itself', 'Seeing the bicycle does not reveal the approved checks, warnings or maintenance actions.', 'Open the controlled evidence before deciding whether the bicycle is safe.', 2, { outcome: 'documentation-enables-user' }],
  ['MOD-01-BLK-02-MATCH', 'MOD-01-STG-02', 'matching-activity', 'One product, different information needs', 'The rider, technician and parts team work with the same bicycle but require different publication outputs.', 'Match each person with the information needed to complete their task.', 1, stageConfigurations.peopleDocuments],
  ['MOD-01-BLK-03-TRANSFER', 'MOD-01-STG-03', 'transition', 'The same problem exists in industry', 'A pump CAD model defines geometry, while drawings, BOMs, reports and procedures answer different user questions.', 'Investigate the controlled pump evidence.', 1, stageConfigurations.beyondCad],
  ['MOD-01-BLK-04-INSPECT', 'MOD-01-STG-04', 'hotspot-activity', 'Inspect X2-PMP-003 Impeller', 'Geometry can expose the component, but it cannot supply isolation conditions, approved tools, wear limits or disposition criteria.', 'Locate the impeller and close all five information gaps.', 1, stageConfigurations.inspection],
  ['MOD-01-BLK-05-LIFECYCLE', 'MOD-01-STG-05', 'matching-activity', 'Control the documentation lifecycle', 'Engineering information must be authored, reviewed, approved, published and revised under control.', 'Sequence the lifecycle and resolve the revision scenario.', 1, stageConfigurations.lifecycle],
  ['MOD-01-BLK-06-CAREER', 'MOD-01-STG-06', 'reflection', 'Discover where you could contribute', 'Technical writers and illustrators transform engineering knowledge for users across aerospace, automotive, manufacturing, energy and other sectors.', 'Complete the industry map and short career work samples.', 1, stageConfigurations.career],
  ['MOD-01-BLK-07-HANDOVER', 'MOD-01-STG-07', 'decision', 'Release the product to its users', 'A product is ready only when its controlled information package supports safe operation, inspection, maintenance and parts identification.', 'Select the minimum controlled handover package.', 1, stageConfigurations.handover],
];

for (const [blockCode, stageCode, blockType, title, body, instruction, sortOrder, configuration] of blocks) {
  await upsertItem('stage_blocks', 'block_code', blockCode, {
    stage: stages[stageCode].id, block_code: blockCode, block_type: blockType, title, body, instruction,
    sort_order: sortOrder, configuration, status: 'published',
  });
}

const stageOneBlock = await firstItem('stage_blocks', 'block_code', 'MOD-01-BLK-01-SCENE');
const decisions = [
  ['MOD-01-OPT-01-RIDE', 'Ride carefully and check it later', 'ride', false, '', 'Unsafe. A suspected brake defect must be investigated before the bicycle is used.', 1],
  ['MOD-01-OPT-01-GUESS', 'Tighten a visible part without instructions', 'guess', false, '', 'Geometry alone does not identify the approved check, adjustment or acceptance condition.', 2],
  ['MOD-01-OPT-01-CHECK', 'Stop and open the controlled brake information', 'inspect-information', true, 'Correct. The user needs approved pre-operation and brake information before making a safety decision.', '', 3],
];

for (const [optionCode, optionText, optionValue, isCorrect, correctFeedback, incorrectFeedback, sortOrder] of decisions) {
  await upsertItem('interaction_options', 'option_code', optionCode, {
    stage_block: stageOneBlock.id, option_code: optionCode, option_text: optionText, option_value: optionValue,
    is_correct: isCorrect, correct_feedback: correctFeedback, incorrect_feedback: incorrectFeedback, sort_order: sortOrder,
  });
}

const bikeIllustration = await firstItem('engineering_assets', 'asset_code', 'S1000D-BIKE-ILLUSTRATION');
const bikeHotspots = [
  ['MOD-01-HS-BRAKE-LEVER', 'Brake lever', 72, 18, 'Squeeze the front-brake lever and identify where the rider initiates the braking action.', 'The brake lever is the rider input, but geometry does not specify the acceptable response.', 1],
  ['MOD-01-HS-BRAKE-CABLE', 'Brake cable', 69, 24, 'Trace the cable from the handlebar toward the front brake.', 'The cable transfers the rider input to the brake assembly; its condition needs an approved check.', 2],
  ['MOD-01-HS-FRONT-BRAKE', 'Front-brake assembly', 70, 39, 'Locate the front-brake arms and their relationship to the wheel rim.', 'The assembly is visible, but its approved test and adjustment criteria come from controlled information.', 3],
  ['MOD-01-HS-BRAKE-PADS', 'Brake pads and rim contact', 68, 44, 'Inspect the brake-pad contact area at the front-wheel rim.', 'Pad thickness, condition and contact cannot be accepted from this illustration alone.', 4],
];

for (const [hotspotCode, label, positionX, positionY, instruction, successFeedback, sortOrder] of bikeHotspots) {
  await upsertItem('hotspots', 'hotspot_code', hotspotCode, {
    stage_block: stageOneBlock.id,
    hotspot_code: hotspotCode,
    label,
    component_id: hotspotCode.replace('MOD-01-HS-', ''),
    position_x: positionX,
    position_y: positionY,
    position_z: null,
    action_type: 'inspect-2d',
    instruction,
    success_feedback: successFeedback,
    related_asset: bikeIllustration.id,
    sort_order: sortOrder,
  });
}

const publicPolicy = (await request('/policies?filter[name][_eq]=$t:public_label&limit=1')).data[0];
if (!publicPolicy) throw new Error('Directus public policy was not found.');
const readableCollections = [
  'learning_modules', 'learning_objectives', 'module_stages', 'stage_blocks', 'interaction_options',
  'engineering_assets', 'hotspots', 'inspection_requirements', 'directus_files',
];
for (const collection of readableCollections) {
  const query = new URLSearchParams({
    'filter[policy][_eq]': publicPolicy.id,
    'filter[collection][_eq]': collection,
    'filter[action][_eq]': 'read',
    limit: '1',
  });
  const existing = (await request(`/permissions?${query}`)).data[0];
  const permission = { policy: publicPolicy.id, collection, action: 'read', permissions: {}, validation: {}, presets: null, fields: ['*'] };
  if (existing) await request(`/permissions/${existing.id}`, { method: 'PATCH', body: permission });
  else await request('/permissions', { method: 'POST', body: permission });
}

console.log(`Module 1 experience ready: ${stageDefinitions.length} stages, ${blocks.length} blocks, ${sources.length} selected S1000D assets, ${bikeHotspots.length} bike hotspots.`);
