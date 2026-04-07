import React, { useState, useCallback } from 'react';
import FarmMap from './components/FarmMap';
import FilterPanel from './components/FilterPanel';
import ZonaDisponiblePanel from './components/ZonaDisponiblePanel';
import { useFarms, useFilterOptions } from './hooks/useFarms';
import { useZonaDisponible } from './hooks/useZonaDisponible';

const TABS = [
  { id: 'filters', label: 'Filtres' },
  { id: 'zona', label: 'Zona Disponible' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('filters');
  const [filters, setFilters] = useState({});
  const [mapBounds, setMapBounds] = useState(null);

  const { farms, loading: farmsLoading } = useFarms(filters);
  const filterOptions = useFilterOptions();
  const {
    buffers,
    freeZone,
    loading: zonaLoading,
    progress,
    error: zonaError,
    compute,
    calcHuecos,
    clear,
  } = useZonaDisponible();

  const handleCompute = useCallback(
    (especie) => {
      if (mapBounds) compute(especie, mapBounds);
    },
    [mapBounds, compute]
  );

  const handleCalcHuecos = useCallback(
    (especie) => {
      if (mapBounds) calcHuecos(especie, mapBounds);
    },
    [mapBounds, calcHuecos]
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
      {/* Sidebar */}
      <aside className="w-80 min-w-[280px] bg-white border-r border-gray-200 flex flex-col shadow-sm z-10">
        <div className="px-5 pt-5 pb-3 border-b border-gray-100">
          <h1 className="text-lg font-bold text-gray-900 leading-tight">
            🐄 Farm Map Catalunya
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Planificació ramadera · Instrucció nº 1
          </p>
        </div>

        <div className="flex border-b border-gray-100">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'filters' && (
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              options={filterOptions}
              farmCount={farms.length}
              loading={farmsLoading}
            />
          )}
          {activeTab === 'zona' && (
            <ZonaDisponiblePanel
              onCompute={handleCompute}
              onCalcHuecos={handleCalcHuecos}
              onClear={clear}
              loading={zonaLoading}
              progress={progress}
              error={zonaError}
              hasBuffers={buffers.length > 0}
              hasFreeZone={!!freeZone}
            />
          )}
        </div>

        <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400 text-center">
          Dades: Transparència Catalunya · OSM · © 2026
        </div>
      </aside>

      {/* Map */}
      <main className="flex-1 relative">
        {(farmsLoading || zonaLoading) && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000] bg-white/90 backdrop-blur border border-gray-200 rounded-full px-4 py-1.5 shadow text-sm text-gray-700 flex items-center gap-2">
            <svg className="animate-spin w-4 h-4 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
            {progress || 'Carregant dades...'}
          </div>
        )}
        <FarmMap
          farms={farms}
          buffers={buffers}
          freeZone={freeZone}
          onBoundsChange={setMapBounds}
        />
      </main>
    </div>
  );
}
