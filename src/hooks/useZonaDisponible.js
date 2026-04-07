import { useState, useCallback, useRef } from 'react';
import { fetchAllByEspecie } from '../api/granjes';
import { fetchOsmData, parseOsmResult } from '../api/osm';
import { farmLatLng, buildBuffer, buildRoadBuffer, buildPolyBuffer, unionAll, calcFreeZone, bboxFromLeafletBounds } from '../utils/geoUtils';
import { getExclusionRules } from '../utils/exclusionRules';

export function useZonaDisponible() {
  const [buffers, setBuffers] = useState([]);
  const [freeZone, setFreeZone] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const compute = useCallback(async (especie, mapBounds) => {
    if (abortRef.current) abortRef.current.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setLoading(true);
    setError(null);
    setBuffers([]);
    setFreeZone(null);

    try {
      const rules = getExclusionRules(especie);

      // 1. Download all farms of this species (paginated)
      setProgress('Descarregant granges...');
      const farms = await fetchAllByEspecie(especie, ctrl.signal);

      // 2. Fetch OSM data for current viewport
      setProgress('Obtenint dades OpenStreetMap...');
      const sw = mapBounds.getSouthWest();
      const ne = mapBounds.getNorthEast();
      const osmRaw = await fetchOsmData(
        { south: sw.lat, west: sw.lng, north: ne.lat, east: ne.lng },
        ctrl.signal
      );
      const { residentialAreas, roads } = parseOsmResult(osmRaw);

      const exclusionPolys = [];

      // 3. Farm-to-farm buffers
      setProgress(`Calculant buffers de ${farms.length} granges...`);
      for (const farm of farms) {
        const coords = farmLatLng(farm);
        if (!coords) continue;
        const [lat, lng] = coords;

        const r = rules.toFarm?.default ?? 500;
        const buf = buildBuffer(lng, lat, r, {
          type: 'farm',
          farm_id: farm.codi_rega || farm.marca_oficial,
          especie,
        });
        if (buf) exclusionPolys.push(buf);
      }

      // 4. Urban area buffers
      if (rules.toUrban) {
        setProgress('Calculant buffers de nuclis urbans...');
        for (const feat of residentialAreas.features) {
          const buf = buildPolyBuffer(feat, rules.toUrban);
          if (buf) exclusionPolys.push(buf);
        }
      }

      // 5. Road buffers
      for (const feat of roads.features) {
        const hw = feat.properties?.highway;
        let r = null;
        if ((hw === 'motorway' || hw === 'trunk') && rules.toMotorway) r = rules.toMotorway;
        else if (hw === 'primary' && rules.toPrimary) r = rules.toPrimary;

        if (r) {
          const buf = buildRoadBuffer(feat, r);
          if (buf) exclusionPolys.push(buf);
        }
      }

      setBuffers(exclusionPolys.map((p) => ({ ...p, properties: { ...p.properties, color: rules.color } })));
      setProgress('');
      setLoading(false);

      return exclusionPolys;
    } catch (err) {
      if (!ctrl.signal.aborted) {
        setError(err.message);
        setProgress('');
        setLoading(false);
      }
      return [];
    }
  }, []);

  const calcHuecos = useCallback(async (especie, mapBounds) => {
    setLoading(true);
    setProgress('Calculant zones lliures...');
    try {
      const exclusionPolys = await compute(especie, mapBounds);
      const bbox = bboxFromLeafletBounds(mapBounds);
      const free = calcFreeZone(bbox, exclusionPolys);
      setFreeZone(free);
      setLoading(false);
      setProgress('');
    } catch (err) {
      setError(err.message);
      setLoading(false);
      setProgress('');
    }
  }, [compute]);

  const clear = useCallback(() => {
    if (abortRef.current) abortRef.current.abort();
    setBuffers([]);
    setFreeZone(null);
    setError(null);
    setProgress('');
    setLoading(false);
  }, []);

  return { buffers, freeZone, loading, progress, error, compute, calcHuecos, clear };
}
