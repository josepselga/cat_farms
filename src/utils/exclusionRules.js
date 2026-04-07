/**
 * Exclusion distances (in metres) per species category.
 * Based on: "Instrucció nº 1: CONDICIONS D'UBICACIÓ" – Generalitat de Catalunya (v.2025)
 */

export const SPECIES_OPTIONS = [
  { value: 'all', label: 'Totes les espècies' },
  { value: 'Porcí', label: 'Porcí' },
  { value: 'Gallines i pollastres', label: 'Gallines i pollastres' },
  { value: 'Galls dindi', label: 'Galls dindi' },
  { value: 'Guatlles', label: 'Guatlles' },
  { value: 'Ànecs', label: 'Ànecs' },
  { value: 'Oques', label: 'Oques' },
  { value: 'Boví', label: 'Boví' },
  { value: 'Oví', label: 'Oví' },
  { value: 'Cabrum', label: 'Cabrum' },
  { value: 'Abella', label: 'Apicultura (Abella)' },
  { value: 'Conill', label: 'Conill (Cunicultura)' },
  { value: 'Èquid', label: 'Èquid' },
];

export const ESTAT_OPTIONS = [
  { value: 'all', label: 'Tots els estats' },
  { value: 'Activa', label: 'Activa' },
  { value: 'Inactiva', label: 'Inactiva' },
  { value: 'Baixa', label: 'Baixa' },
];

/**
 * Returns exclusion rule object for the "new farm" tool based on species.
 *
 * Distances:
 *   toUrban        – distance (m) to residential/urban nucleus
 *   toSlaughterhouse – distance (m) to slaughterhouse (escorxador) [Porcí only]
 *   toMotorway     – distance (m) to motorway/trunk roads
 *   toPrimary      – distance (m) to primary roads
 *   toFarm         – { default, grupI, grupII, grupIII, grupEspecial }
 *                    farm-to-farm distances (metres); keyed by group if applicable
 *   toHousing      – distance (m) to isolated rural housing
 */
export function getExclusionRules(species) {
  const s = (species || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  if (s.includes('porci') || s.includes('porc')) {
    return {
      label: 'Porcí',
      toUrban: 1000,
      toSlaughterhouse: 2000,
      toMotorway: 100,
      toPrimary: 100,
      toHousing: 500,
      toFarm: {
        grupI: 500,
        grupII: 1000,
        grupIII: 1500,
        grupEspecial: 2000,
        default: 500,
      },
      color: '#ef4444',
    };
  }

  // Aviram: gallines, galls dindi, guatlles, ànecs, oques, perdius, faisans, etc.
  if (
    s.includes('gallin') || s.includes('gall') || s.includes('pollastre') ||
    s.includes('guatll') || s.includes('anec') || s.includes('oques') ||
    s.includes('perdiu') || s.includes('faisa') || s.includes('ratite') || s.includes('colom')
  ) {
    return {
      label: 'Aviram',
      toUrban: 500,
      toSlaughterhouse: null,
      toMotorway: 50,
      toPrimary: 25,
      toHousing: 200,
      toFarm: {
        A: 500,
        B: 1000,
        C: 1500,
        D: 2000,
        default: 500,
      },
      color: '#f97316',
    };
  }

  // Remugants: Boví, Oví, Cabrum, Èquid
  if (s.includes('bovi') || s.includes('ovi') || s.includes('cabrum') || s.includes('equid') || s.includes('senglar')) {
    return {
      label: 'Boví / Remugants',
      toUrban: 300,
      toSlaughterhouse: null,
      toMotorway: 50,
      toPrimary: 25,
      toHousing: 100,
      toFarm: {
        petita: 100,
        mitjana: 250,
        gran: 500,
        default: 100,
      },
      color: '#a855f7',
    };
  }

  // Apicultura (Abella)
  if (s.includes('abella') || s.includes('apicultura')) {
    return {
      label: 'Apicultura',
      toUrban: 400,
      toSlaughterhouse: null,
      toMotorway: null,
      toPrimary: null,
      toHousing: 100,
      toFarm: { default: 100 },
      color: '#eab308',
    };
  }

  // Generic fallback
  return {
    label: species,
    toUrban: 500,
    toSlaughterhouse: null,
    toMotorway: 50,
    toPrimary: 25,
    toHousing: 100,
    toFarm: { default: 200 },
    color: '#6366f1',
  };
}
