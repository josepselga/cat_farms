import {
  point,
  buffer,
  union,
  featureCollection,
  difference,
  bboxPolygon,
  distance,
} from '@turf/turf';

/**
 * Parse a DMS coordinate string like "42.0º 8.0' 33.0498''" into decimal degrees.
 * Handles both º and ° degree symbols. Returns null if parsing fails.
 */
export function parseDMS(dmsStr) {
  if (!dmsStr || typeof dmsStr !== 'string') return null;
  // Match: degrees° minutes' seconds''
  const m = dmsStr.match(/([\d.]+)\s*[º°]\s*([\d.]+)['']\s*([\d.]+)['']{1,2}/);
  if (!m) {
    // Fallback: try plain decimal
    const n = parseFloat(dmsStr);
    return isFinite(n) ? n : null;
  }
  const [, d, min, sec] = m.map(Number);
  return d + min / 60 + sec / 3600;
}

/**
 * Extract decimal [lat, lng] from a farm API record.
 * Returns null if coordinates cannot be determined.
 */
export function farmLatLng(farm) {
  const lat = parseDMS(farm.latitud);
  const lng = parseDMS(farm.longitud);
  if (lat !== null && lng !== null && isFinite(lat) && isFinite(lng)) {
    return [lat, lng];
  }
  return null;
}

/**
 * Build a Turf.js buffer circle (polygon) around a point.
 * @param {number} lng
 * @param {number} lat
 * @param {number} radiusMetres
 * @param {object} properties
 */
export function buildBuffer(lng, lat, radiusMetres, properties = {}) {
  const pt = point([lng, lat]);
  return buffer(pt, radiusMetres / 1000, { units: 'kilometers', steps: 32, properties });
}

/**
 * Build a buffer around a LineString (road).
 */
export function buildRoadBuffer(lineGeoJson, radiusMetres) {
  return buffer(lineGeoJson, radiusMetres / 1000, { units: 'kilometers', steps: 16 });
}

/**
 * Build a buffer around a Polygon (urban area).
 */
export function buildPolyBuffer(polygonGeoJson, radiusMetres) {
  return buffer(polygonGeoJson, radiusMetres / 1000, { units: 'kilometers', steps: 16 });
}

/**
 * Union an array of GeoJSON polygons into one multipolygon.
 */
export function unionAll(features) {
  if (!features || features.length === 0) return null;
  let result = features[0];
  for (let i = 1; i < features.length; i++) {
    try {
      const u = union(featureCollection([result, features[i]]));
      if (u) result = u;
    } catch {
      // skip invalid geometries
    }
  }
  return result;
}

/**
 * Subtract an array of exclusion polygons from a bounding polygon.
 * Returns the remaining "free" area or null if nothing remains.
 */
export function calcFreeZone(boundingPoly, exclusionPolygons) {
  if (!exclusionPolygons || exclusionPolygons.length === 0) return boundingPoly;

  const exclusionUnion = unionAll(exclusionPolygons);
  if (!exclusionUnion) return boundingPoly;

  try {
    return difference(featureCollection([boundingPoly, exclusionUnion]));
  } catch {
    return null;
  }
}

/**
 * Create a GeoJSON bounding box polygon from Leaflet bounds.
 */
export function bboxFromLeafletBounds(bounds) {
  const sw = bounds.getSouthWest();
  const ne = bounds.getNorthEast();
  return bboxPolygon([sw.lng, sw.lat, ne.lng, ne.lat]);
}

/**
 * Compute the distance (metres) between two [lng, lat] points.
 */
export function distanceMetres(lngLat1, lngLat2) {
  return distance(point(lngLat1), point(lngLat2), { units: 'kilometers' }) * 1000;
}
