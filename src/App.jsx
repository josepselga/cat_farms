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
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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
      setIsSidebarOpen(false); // Close sidebar on mobile after compute
    },
    [mapBounds, compute]
  );

  const handleCalcHuecos = useCallback(
    (especie) => {
      if (mapBounds) calcHuecos(especie, mapBounds);
      setIsSidebarOpen(false);
    },
    [mapBounds, calcHuecos]
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsSidebarOpen(true)}
        className="md:hidden fixed top-4 left-4 z-30 bg-white p-2.5 rounded-xl shadow-lg border border-gray-200 text-gray-700 hover:bg-gray-50 active:scale-95 transition-all"
        aria-label="Obrir menú"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
        </svg>
      </button>

      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-80 bg-white border-r border-gray-200 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 md:shadow-sm
      `}>
        <div className="px-5 pt-5 pb-3 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-tight">
              🐄 Granges Catalunya
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Planificació ramadera · Instrucció nº 1
            </p>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden p-2 text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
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
      <main className="flex-1 relative w-full h-full overflow-hidden">
        {(farmsLoading || zonaLoading) && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-white/90 backdrop-blur border border-gray-200 rounded-full px-4 py-1.5 shadow-lg text-sm text-gray-700 flex items-center gap-2 max-w-[90%] whitespace-nowrap overflow-hidden">
            <svg className="animate-spin w-4 h-4 text-blue-500 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
            <span className="truncate">{progress || 'Carregant dades...'}</span>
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
