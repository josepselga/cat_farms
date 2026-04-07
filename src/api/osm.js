/**
 * Fetch OSM data via Overpass API for urban areas and roads within a bounding box.
 * bbox: { south, west, north, east }
 */
const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

function buildQuery(bbox) {
  const b = `${bbox.south},${bbox.west},${bbox.north},${bbox.east}`;
  return `
[out:json][timeout:30];
(
  way["landuse"="residential"](${b});
  relation["landuse"="residential"](${b});
  way["highway"~"^(motorway|trunk|primary)$"](${b});
);
out geom;
  `.trim();
}

export async function fetchOsmData(bbox, signal) {
  const query = buildQuery(bbox);
  const res = await fetch(OVERPASS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(query)}`,
    signal,
  });

  if (!res.ok) throw new Error(`Overpass HTTP ${res.status}`);
  return res.json();
}

/**
 * Parse Overpass result into two GeoJSON feature collections:
 * - residentialAreas: polygons of landuse=residential
 * - roads: linestrings of highways
 */
export function parseOsmResult(osmData) {
  const residentialAreas = [];
  const roads = [];

  for (const el of osmData.elements) {
    if (el.type === 'way' && el.geometry) {
      const coords = el.geometry.map((n) => [n.lon, n.lat]);

      if (el.tags?.landuse === 'residential' && coords.length >= 4) {
        // close the ring
        if (
          coords[0][0] !== coords[coords.length - 1][0] ||
          coords[0][1] !== coords[coords.length - 1][1]
        ) {
          coords.push(coords[0]);
        }
        residentialAreas.push({
          type: 'Feature',
          properties: { osm_id: el.id, type: 'residential' },
          geometry: { type: 'Polygon', coordinates: [coords] },
        });
      }

      const hw = el.tags?.highway;
      if (hw === 'motorway' || hw === 'trunk' || hw === 'primary') {
        roads.push({
          type: 'Feature',
          properties: { osm_id: el.id, highway: hw },
          geometry: { type: 'LineString', coordinates: coords },
        });
      }
    }
  }

  return {
    residentialAreas: { type: 'FeatureCollection', features: residentialAreas },
    roads: { type: 'FeatureCollection', features: roads },
  };
}
