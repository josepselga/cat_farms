import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, GeoJSON, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import FarmPopup from './FarmPopup';
import { farmLatLng, distanceMetres } from '../utils/geoUtils';

const CATALONIA_CENTER = [41.8, 1.8];
const DEFAULT_ZOOM = 8;

function BoundsUpdater({ onBoundsChange }) {
  const map = useMapEvents({
    moveend: () => onBoundsChange(map.getBounds()),
    zoomend: () => onBoundsChange(map.getBounds()),
  });
  const m = useMap();
  useEffect(() => { onBoundsChange(m.getBounds()); }, []);
  return null;
}

// Vibrant palette — high saturation, high brightness
const SPECIES_PALETTE = [
  '#FF2D55', '#34C759', '#007AFF', '#FF9500', '#AF52DE',
  '#00C7BE', '#FF375F', '#30B0C7', '#FF6B00', '#BF5AF2',
  '#FFD60A', '#32D74B', '#FF453A', '#64D2FF', '#FF2D55',
  '#AC8E68', '#6AC4DC', '#FF6482', '#30D158', '#5E5CE6',
];

export function speciesColor(especie) {
  if (!especie) return '#5E5CE6';
  let h = 5381;
  for (let i = 0; i < especie.length; i++) {
    h = ((h << 5) + h) ^ especie.charCodeAt(i);
  }
  return SPECIES_PALETTE[(h >>> 0) % SPECIES_PALETTE.length];
}

function nearestBySpecies(farm, allFarms) {
  const coords = farmLatLng(farm);
  if (!coords) return {};
  const [lat, lng] = coords;
  const nearest = {};
  for (const f of allFarms) {
    if (f === farm) continue;
    const fc = farmLatLng(f);
    if (!fc) continue;
    const d = distanceMetres([lng, lat], [fc[1], fc[0]]);
    const sp = f.esp_cie || 'Altres';
    if (nearest[sp] === undefined || d < nearest[sp]) nearest[sp] = d;
  }
  return nearest;
}

function LazyFarmPopup({ farm, allFarms }) {
  const [bySpecies, setBySpecies] = useState(null);
  useEffect(() => { setBySpecies(nearestBySpecies(farm, allFarms)); }, [farm, allFarms]);
  return <FarmPopup farm={farm} nearbyBySpecies={bySpecies} />;
}

function SpeciesLegend({ farms }) {
  const [isOpen, setIsOpen] = useState(true);
  const species = useMemo(() => {
    const seen = new Set();
    farms.forEach((f) => { if (f.esp_cie) seen.add(f.esp_cie); });
    return [...seen].sort((a, b) => a.localeCompare(b, 'ca'));
  }, [farms]);

  if (species.length === 0) return null;

  return (
    <div className="absolute bottom-6 right-3 z-[1000] flex flex-col items-end gap-2">
      {isOpen ? (
        <div className="bg-white/95 backdrop-blur border border-gray-200 rounded-2xl shadow-xl p-3.5 max-h-64 overflow-y-auto w-48 transition-all">
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-xs font-bold text-gray-800 uppercase tracking-wider">Espècies</p>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
          <div className="space-y-1.5">
            {species.map((sp) => (
              <div key={sp} className="flex items-center gap-2.5 group">
                <span className="w-3 h-3 rounded-full flex-shrink-0 border border-black/5 shadow-sm"
                  style={{ backgroundColor: speciesColor(sp) }} />
                <span className="text-xs text-gray-600 truncate group-hover:text-gray-900 transition-colors">{sp}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-white/95 backdrop-blur border border-gray-200 rounded-full shadow-lg p-3 text-gray-700 hover:bg-white transition-all active:scale-95"
          aria-label="Mostrar llegenda"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        </button>
      )}
    </div>
  );
}

/** Inner component: has map context, filters farms to viewport, renders markers on top of GeoJSON layers */
function FarmMarkers({ farms }) {
  const map = useMap();
  const [bounds, setBounds] = useState(() => map.getBounds());
  useMapEvents({
    moveend: () => setBounds(map.getBounds()),
    zoomend: () => setBounds(map.getBounds()),
  });

  const visibleFarms = useMemo(() => {
    const expanded = bounds.pad(0.15);
    return farms.filter((f) => {
      const c = farmLatLng(f);
      return c && expanded.contains([c[0], c[1]]);
    });
  }, [farms, bounds]);

  return visibleFarms.map((farm, i) => {
    const coords = farmLatLng(farm);
    if (!coords) return null;
    const [lat, lng] = coords;
    const color = speciesColor(farm.esp_cie);

    return (
      <CircleMarker
        key={`${farm.codi_rega || ''}-${farm.esp_cie || ''}-${i}`}
        center={[lat, lng]}
        radius={6}
        pathOptions={{
          color: '#ffffff',
          weight: 2,
          fillColor: color,
          fillOpacity: 1,
          opacity: 1,
        }}
      >
        <Popup minWidth={240}>
          <LazyFarmPopup farm={farm} allFarms={farms} />
        </Popup>
      </CircleMarker>
    );
  });
}

export default function FarmMap({ farms, buffers, freeZone, onBoundsChange }) {
  return (
    <div className="h-full w-full relative">
      <MapContainer
        center={CATALONIA_CENTER}
        zoom={DEFAULT_ZOOM}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <BoundsUpdater onBoundsChange={onBoundsChange} />

        {/* Buffers — rendered first so they appear BELOW farm markers */}
        {buffers.map((buf, i) => (
          <GeoJSON
            key={`buf-${i}`}
            data={buf}
            style={{
              color: buf.properties?.color || '#ef4444',
              fillColor: buf.properties?.color || '#ef4444',
              fillOpacity: 0.15,
              weight: 1.5,
              opacity: 0.6,
            }}
          />
        ))}

        {freeZone && (
          <GeoJSON
            key="free-zone"
            data={freeZone}
            style={{
              color: '#16a34a',
              fillColor: '#22c55e',
              fillOpacity: 0.25,
              weight: 2,
              dashArray: '6 4',
            }}
          />
        )}

        {/* Farm markers — rendered AFTER GeoJSON so SVG stacking order puts them on top */}
        <FarmMarkers farms={farms} />
      </MapContainer>
      <SpeciesLegend farms={farms} />
    </div>
  );
}

