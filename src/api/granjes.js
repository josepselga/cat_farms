// API SODA v2.1 – Transparència Catalunya
// Dataset: 7bpt-5azk  (Registre d'explotacions ramaderes)
//
// NOTE: URLSearchParams encodes '$' to '%24' which breaks SODA query params.
// All URLs are built with template literals to keep literal '$' characters.
//
// Real field names (discovered from the API):
//   esp_cie, estat_explotaci_, demarcaci_territorial, comarca, municipi,
//   tipus_explotaci, nom_explotaci, adre_a_explotaci, codi_rega, marca_oficial,
//   latitud, longitud (DMS format), total_ub, capacitat_productiva

const BASE_URL = 'https://analisi.transparenciacatalunya.cat/resource/7bpt-5azk.json';
const PAGE_SIZE = 1000;

/**
 * Fetch all records for a given species (paginated – full dataset).
 */
export async function fetchAllByEspecie(especie, signal) {
  const results = [];
  let offset = 0;

  while (true) {
    const url = `${BASE_URL}?$limit=${PAGE_SIZE}&$offset=${offset}&esp_cie=${encodeURIComponent(especie)}`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

    const page = await res.json();
    results.push(...page);

    if (page.length < PAGE_SIZE) break;
    offset += PAGE_SIZE;
  }

  return results;
}

// Map UI filter keys to actual API field names
const FIELD_MAP = {
  estat_explotacio: 'estat_explotaci_',
  provincia: 'demarcaci_territorial',
  comarca: 'comarca',
  municipi: 'municipi',
  tipus_explotacio: 'tipus_explotaci',
  especie: 'esp_cie',
};

/**
 * Build the filter query string portion from UI filter object.
 * Supports array values (multi-select) via SoQL $where IN clause.
 */
function buildFilterQuery(filters) {
  const whereClauses = [];

  for (const [uiKey, val] of Object.entries(filters)) {
    if (val === undefined || val === null || val === 'all') continue;
    if (Array.isArray(val) && val.length === 0) continue;
    // Capacity minimum filters: keys ending in _gte → field >= value
    if (uiKey.endsWith('_gte')) {
      const apiKey = uiKey.slice(0, -4);
      const num = Number(val);
      if (!isNaN(num) && num > 0) whereClauses.push(`${apiKey}>=${num}`);
      continue;
    }
    const apiKey = FIELD_MAP[uiKey] || uiKey;

    if (Array.isArray(val)) {
      const inList = val.map((v) => `'${String(v).replace(/'/g, "''")}'`).join(',');
      whereClauses.push(`${apiKey} in(${inList})`);
    } else {
      whereClauses.push(`${apiKey}='${String(val).replace(/'/g, "''")}'`);
    }
  }

  if (whereClauses.length === 0) return '';
  return `&$where=${encodeURIComponent(whereClauses.join(' AND '))}`;
}

/**
 * Fetch ALL farms matching filters (paginated). No hard limit.
 */
export async function fetchFarms(filters = {}, signal) {
  const filterQs = buildFilterQuery(filters);
  const results = [];
  let offset = 0;

  while (true) {
    const url = `${BASE_URL}?$limit=${PAGE_SIZE}&$offset=${offset}${filterQs}`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

    const page = await res.json();
    results.push(...page);

    if (page.length < PAGE_SIZE) break;
    offset += PAGE_SIZE;
  }

  return results;
}

/**
 * Fetch distinct values for a field using $group (fast – returns only unique values).
 */
export async function fetchDistinctValues(apiField) {
  const url = `${BASE_URL}?$select=${encodeURIComponent(apiField)}&$group=${encodeURIComponent(apiField)}&$limit=50000`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  const data = await res.json();

  return data
    .map((row) => row[apiField])
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, 'ca'));
}
