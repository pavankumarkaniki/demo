export interface DirectusChapter {
  id: number;
  chapter_code: string;
  title: string;
  overview: string;
  learning_objectives: string;
  category?: string;
  date_created?: string;
}

export interface DirectusManual {
  id: number;
  manual_code: string;
  title: string;
  manual_type: string;
  procedure_steps: string;
  part_number: string;
  safety_warning: string;
}

const DIRECTUS_URL = import.meta.env.VITE_DIRECTUS_URL || 'http://localhost:8055';

export async function fetchChaptersFromDirectus(): Promise<DirectusChapter[]> {
  try {
    const response = await fetch(`${DIRECTUS_URL}/items/Chapters`);
    if (!response.ok) {
      throw new Error(`Directus HTTP Error ${response.status}`);
    }
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.warn('Directus Chapters fetch warning, falling back to local dataset:', error);
    return [
      {
        id: 1,
        chapter_code: 'Chapter 01',
        title: 'Introduction to Technical Documentation',
        overview: '<p>Technical documentation serves as the essential communication link between engineering design, manufacturing, and operational maintenance.</p>',
        learning_objectives: '<ul><li>Understand the critical role of technical documentation in engineering operations.</li></ul>',
      },
    ];
  }
}

export async function fetchManualsFromDirectus(): Promise<DirectusManual[]> {
  try {
    const response = await fetch(`${DIRECTUS_URL}/items/manuals`);
    if (!response.ok) {
      throw new Error(`Directus HTTP Error ${response.status}`);
    }
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.warn('Directus Manuals fetch warning, falling back to local dataset:', error);
    return [
      {
        id: 1,
        manual_code: 'AMM-72-10-01',
        title: 'Turbofan Nacelle & Fan Rotor Line Inspection',
        manual_type: 'AMM',
        procedure_steps: '<ol><li>De-energize engine ignition relay and attach lock-out tag #401.</li><li>Release nacelle cowl quick-release latches (Pins #42-A and #42-B).</li><li>Slide outer nacelle cowling rearward 450mm along guide rails.</li><li>Inspect Stage 1 titanium fan blade leading edge for erosion or micro-cracks.</li><li>Verify fan blade tip clearance using feeler gauge #0.8mm (Max limit: 1.2mm).</li></ol>',
        part_number: 'FB-8021-A',
        safety_warning: 'WARNING: Ensure engine starter ignition circuit is isolated before reaching into compressor rotor intake.',
      },
      {
        id: 2,
        manual_code: 'IPC-72-10-02',
        title: 'Turbofan Core Exploded Parts Catalog',
        manual_type: 'IPC',
        procedure_steps: '<table><tr><th>Item</th><th>Part Name</th><th>Part Number</th></tr><tr><td>01</td><td>Nacelle Cowling Outer Shell</td><td>NC-4410</td></tr><tr><td>02</td><td>Stage 1 Titanium Fan Blade</td><td>FB-8021-A</td></tr><tr><td>03</td><td>Rotor Shaft Retainer Nut</td><td>RN-9921</td></tr></table>',
        part_number: 'NC-4410',
        safety_warning: 'NOTE: Replace all high-temp O-ring seals whenever disassembling rotor housing.',
      },
    ];
  }
}
