import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const baseUrl = process.env.DIRECTUS_URL ?? 'http://localhost:8055';
const adminEmail = process.env.DIRECTUS_ADMIN_EMAIL ?? 'admin@x2idoc.com';
const adminPassword = process.env.DIRECTUS_ADMIN_PASSWORD;
const workspaceRoot = path.resolve(import.meta.dirname, '..', '..');

if (!adminPassword) {
  throw new Error('DIRECTUS_ADMIN_PASSWORD is required.');
}

async function request(route, options = {}) {
  const headers = new Headers(options.headers ?? {});
  if (globalThis.accessToken) headers.set('Authorization', `Bearer ${globalThis.accessToken}`);
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');

  const response = await fetch(`${baseUrl}${route}`, {
    ...options,
    headers,
    body: options.body && !(options.body instanceof FormData)
      ? JSON.stringify(options.body)
      : options.body,
  });

  if (!response.ok) {
    throw new Error(`${options.method ?? 'GET'} ${route} failed (${response.status}): ${await response.text()}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

const login = await request('/auth/login', {
  method: 'POST',
  body: { email: adminEmail, password: adminPassword },
});
globalThis.accessToken = login.data.access_token;

async function firstItem(collection, field, value) {
  const query = new URLSearchParams({
    [`filter[${field}][_eq]`]: String(value),
    limit: '1',
  });
  const result = await request(`/items/${collection}?${query}`);
  return result.data[0] ?? null;
}

async function ensureFolder(name, parent = null) {
  const query = new URLSearchParams({
    'filter[name][_eq]': name,
    limit: '100',
  });
  const result = await request(`/folders?${query}`);
  const existing = result.data.find((folder) => (folder.parent ?? null) === parent);
  if (existing) return existing;

  const created = await request('/folders', {
    method: 'POST',
    body: { name, parent },
  });
  console.log(`Created Directus folder: ${name}`);
  return created.data;
}

async function ensureFile(asset, folderId) {
  const query = new URLSearchParams({
    'filter[filename_download][_eq]': asset.filename,
    'filter[folder][_eq]': folderId,
    limit: '1',
  });
  const existing = await request(`/files?${query}`);
  if (existing.data[0]) {
    console.log(`File exists: ${asset.filename}`);
    return existing.data[0];
  }

  const filePath = path.join(workspaceRoot, asset.relativePath);
  const buffer = await fs.readFile(filePath);
  const form = new FormData();
  form.append('folder', folderId);
  form.append('title', asset.title);
  form.append('description', asset.description);
  form.append('file', new Blob([buffer], { type: asset.mimeType }), asset.filename);

  const uploaded = await request('/files', { method: 'POST', body: form });
  console.log(`Uploaded file: ${asset.filename}`);
  return uploaded.data;
}

async function ensureEngineeringAsset(asset, fileId, stageId) {
  const existing = await firstItem('engineering_assets', 'asset_code', asset.assetCode);
  if (existing) {
    console.log(`Engineering asset exists: ${asset.assetCode}`);
    return existing;
  }

  const created = await request('/items/engineering_assets', {
    method: 'POST',
    body: {
      stage: stageId,
      asset_code: asset.assetCode,
      title: asset.title,
      asset_type: asset.assetType,
      file: fileId,
      revision: asset.revision,
      part_number: asset.partNumber,
      is_simulated: asset.isSimulated,
      description: asset.description,
      sort_order: asset.sortOrder,
    },
  });
  console.log(`Created engineering asset: ${asset.assetCode}`);
  return created.data;
}

const moduleFolder = await ensureFolder('Module-01');
const pumpFolder = await ensureFolder('X2-PMP-1000', moduleFolder.id);

const stageCodes = ['MOD-01-STG-03', 'MOD-01-STG-04', 'MOD-01-STG-05'];
const stageIds = {};
for (const code of stageCodes) {
  const stage = await firstItem('module_stages', 'code', code);
  if (!stage) throw new Error(`Required stage is missing: ${code}`);
  stageIds[code] = stage.id;
}

const assets = [
  {
    assetCode: 'X2-PMP-1000-3D',
    stageCode: 'MOD-01-STG-03',
    title: 'X2-PMP-1000 Interactive 3D Assembly',
    assetType: 'glb',
    filename: 'X2_PMP_1000_FINAL.glb',
    relativePath: 'UI_4/public/models/X2_PMP_1000_FINAL.glb',
    mimeType: 'model/gltf-binary',
    revision: 'MVP',
    partNumber: 'X2-PMP-1000',
    isSimulated: true,
    description: 'Interactive centrifugal-pump assembly used for the Module 1 experience-validation prototype.',
    sortOrder: 1,
  },
  {
    assetCode: 'X2-PMP-1000-GA-REV-A',
    stageCode: 'MOD-01-STG-03',
    title: 'General Arrangement Drawing',
    assetType: 'drawing',
    filename: 'X2_PMP_1000_General_Arrangement_Drawing_Rev_A.pdf',
    relativePath: 'UI_4/public/documents/module-1/X2_PMP_1000_General_Arrangement_Drawing_Rev_A.pdf',
    mimeType: 'application/pdf',
    revision: 'A',
    partNumber: 'X2-PMP-1000',
    isSimulated: true,
    description: 'Controlled general-arrangement drawing for the prototype pump.',
    sortOrder: 2,
  },
  {
    assetCode: 'X2-PMP-1000-BOM-REV-A',
    stageCode: 'MOD-01-STG-03',
    title: 'Controlled Bill of Materials',
    assetType: 'bom',
    filename: 'X2_PMP_1000_BOM.csv',
    relativePath: 'UI_4/public/documents/module-1/X2_PMP_1000_BOM.csv',
    mimeType: 'text/csv',
    revision: 'A',
    partNumber: 'X2-PMP-1000',
    isSimulated: true,
    description: 'Controlled component list and part-number mapping for the prototype pump.',
    sortOrder: 3,
  },
  {
    assetCode: 'X2-PMP-1000-TEST-REV-A',
    stageCode: 'MOD-01-STG-03',
    title: 'Simulated Test Report',
    assetType: 'test-report',
    filename: 'X2_PMP_1000_Simulated_Test_Report_Rev_A.pdf',
    relativePath: 'UI_4/public/documents/module-1/X2_PMP_1000_Simulated_Test_Report_Rev_A.pdf',
    mimeType: 'application/pdf',
    revision: 'A',
    partNumber: 'X2-PMP-1000',
    isSimulated: true,
    description: 'Simulated performance and acceptance evidence for the experience prototype.',
    sortOrder: 4,
  },
  {
    assetCode: 'X2-PMP-1000-EXPLODED-REV-A',
    stageCode: 'MOD-01-STG-04',
    title: 'Exploded Assembly Drawing',
    assetType: 'drawing',
    filename: 'X2_PMP_1000_Exploded_Drawing_Rev_A.pdf',
    relativePath: 'UI_4/public/documents/module-1/X2_PMP_1000_Exploded_Drawing_Rev_A.pdf',
    mimeType: 'application/pdf',
    revision: 'A',
    partNumber: 'X2-PMP-1000',
    isSimulated: true,
    description: 'Exploded assembly relationship and component identification drawing.',
    sortOrder: 1,
  },
  {
    assetCode: 'X2-PMP-1000-SECTION-REV-A',
    stageCode: 'MOD-01-STG-04',
    title: 'Sectional Assembly Drawing',
    assetType: 'drawing',
    filename: 'X2_PMP_1000_Sectional_Drawing_Rev_A.pdf',
    relativePath: 'UI_4/public/documents/module-1/X2_PMP_1000_Sectional_Drawing_Rev_A.pdf',
    mimeType: 'application/pdf',
    revision: 'A',
    partNumber: 'X2-PMP-1000',
    isSimulated: true,
    description: 'Sectional view exposing the pump internal component arrangement.',
    sortOrder: 2,
  },
  {
    assetCode: 'X2-PMP-003-INSPECTION-REV-A',
    stageCode: 'MOD-01-STG-04',
    title: 'Impeller Inspection Drawing',
    assetType: 'drawing',
    filename: 'X2_PMP_003_Impeller_Inspection_Drawing_Rev_A.pdf',
    relativePath: 'UI_4/public/documents/module-1/X2_PMP_003_Impeller_Inspection_Drawing_Rev_A.pdf',
    mimeType: 'application/pdf',
    revision: 'A',
    partNumber: 'X2-PMP-003',
    isSimulated: true,
    description: 'Controlled dimensional inspection drawing for the X2-PMP-003 impeller.',
    sortOrder: 3,
  },
  {
    assetCode: 'X2-PMP-1000-OMP-REV-A',
    stageCode: 'MOD-01-STG-04',
    title: 'Operational and Maintenance Procedures',
    assetType: 'procedure',
    filename: 'X2_PMP_1000_Operational_Maintenance_Procedures_Rev_A.pdf',
    relativePath: 'UI_4/public/documents/module-1/X2_PMP_1000_Operational_Maintenance_Procedures_Rev_A.pdf',
    mimeType: 'application/pdf',
    revision: 'A',
    partNumber: 'X2-PMP-1000',
    isSimulated: true,
    description: 'Prototype-controlled safety, operation and maintenance instructions.',
    sortOrder: 4,
  },
  {
    assetCode: 'X2-PMP-1000-REVISION-A-B',
    stageCode: 'MOD-01-STG-05',
    title: 'Revision Change Scenario A to B',
    assetType: 'pdf',
    filename: 'X2_PMP_1000_Revision_Change_Scenario_Rev_A_to_Rev_B.pdf',
    relativePath: 'UI_4/public/documents/module-1/X2_PMP_1000_Revision_Change_Scenario_Rev_A_to_Rev_B.pdf',
    mimeType: 'application/pdf',
    revision: 'A to B',
    partNumber: 'X2-PMP-1000',
    isSimulated: true,
    description: 'Controlled revision scenario used to teach the documentation lifecycle.',
    sortOrder: 1,
  },
];

for (const asset of assets) {
  const file = await ensureFile(asset, pumpFolder.id);
  await ensureEngineeringAsset(asset, file.id, stageIds[asset.stageCode]);
}

console.log(`Module 1 asset provisioning complete: ${assets.length} assets ready.`);

