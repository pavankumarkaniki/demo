// Provisional mapping supplied in turbine part(Sheet1).csv.
// The CSV currently contains CAD source references, not approved part numbers.
export interface TurbinePartRecord {
  meshId: string;
  cadReference: string;
  partName: string;
}

const sourceRows = [
  ['LPC6_STEP.PRT', 'Labyrinth Seal Ring'],
  ['LPT_3333_STEP.PRT', 'Seal Ring, Labyrinth'],
  ['HPC11111_STEP.PRT', 'LABYRINTH SEAL RING'],
  ['LPT_4444_STEP.PRT', 'Stator Vane Ring'],
  ['LPT_1111_STEP.PRT', 'Integrally Bladed Rotor (IBR)'],
  ['HPC2222_STEP.PRT', 'Nozzle Guide Vane Rin'],
  ['LPC2_STEP.PRT', 'Integrally Bladed Rotor (IBR)'],
  ['HPT222_STEP.PRT', 'Integrally Bladed Rotor (IBR)'],
  ['SPP_STEP.PRT', 'Blade Alignment / Locking Pin'],
  ['LPC3_STEP.PRT', 'Integrally Bladed Rotor (IBR)'],
  ['COVER1_STEP.PRT', 'Venturi Tube'],
  ['LPC7_STEP.PRT', 'Integrally Bladed Rotor (IBR)'],
  ['LPC8_STEP.PRT', 'Integrally Bladed Rotor (IBR)'],
  ['FAN_DUCT_STEP.PRT', 'Engine Nacelle'],
  ['LPT_222_STEP.PRT', 'Integrally Bladed Rotor (IBR)'],
  ['SPP_STEP.PRT', 'Blade Alignment / Locking Pin'],
  ['HPT1111_STEP.PRT', 'Blisk (Bladed Disk)'],
  ['LPC5_STEP.PRT', 'Blisk (Bladed Disk)'],
  ['SHAFT222_STEP.PRT', 'Turbine / Compressor Rotor Shaft'],
  ['CONE_STEP.PRT', 'Fan Blisk with Spinner Cone'],
  ['LPC4_STEP.PRT', 'Blisk (Bladed Disk)'],
  ['LPC1_STEP.PRT', 'Integrally Bladed Rotor (IBR)'],
  ['OUTER_COVER_STEP.PRT', 'Blisk (Bladed Disk)'],
  ['HPC333_STEP.PRT', 'Integrally Bladed Rotor (IBR)'],
  ['SHAFT22222222222_STEP.PRT', 'Tie Rod'],
  ['COVER2_STEP.PRT', 'Engine Core Shaft / Spool Casing'],
] as const;

export const turbinePartCatalog: TurbinePartRecord[] = sourceRows.map(([cadReference, partName], index) => ({
  meshId: `empty_${index + 2}`,
  cadReference,
  partName,
}));

export const turbinePartByMeshId = new Map(turbinePartCatalog.map((part) => [part.meshId, part]));
