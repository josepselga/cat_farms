import React, { useState } from 'react';
import { SPECIES_OPTIONS } from '../utils/exclusionRules';

export default function ZonaDisponiblePanel({ onCompute, onCalcHuecos, onClear, loading, progress, error, hasBuffers, hasFreeZone }) {
  const [especie, setEspecie] = useState('');

  const handleCompute = () => {
    if (!especie) return;
    onCompute(especie);
  };

  const handleHuecos = () => {
    if (!especie) return;
    onCalcHuecos(especie);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 mb-1">
        <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
        <h2 className="text-base font-bold text-gray-800">Zona Disponible</h2>
      </div>

      <p className="text-xs text-gray-500 leading-relaxed">
        Calcula els radis d'exclusió per a una nova granja d'una espècie concreta,
        seguint la <em>Instrucció nº 1</em> de la Generalitat.
      </p>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Nova granja: Espècie
        </label>
        <select
          className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-400 transition"
          value={especie}
          onChange={(e) => setEspecie(e.target.value)}
        >
          <option value="">-- Selecciona espècie --</option>
          {SPECIES_OPTIONS.filter((s) => s.value !== 'all').map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <button
        disabled={!especie || loading}
        onClick={handleCompute}
        className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-2 rounded-lg text-sm transition"
      >
        {loading && !hasFreeZone ? 'Calculant...' : 'Calcular Buffers'}
      </button>

      <button
        disabled={!especie || loading}
        onClick={handleHuecos}
        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-2 rounded-lg text-sm transition"
      >
        {loading && hasFreeZone ? 'Calculant...' : 'Calcular Huecos Apta'}
      </button>

      {(hasBuffers || hasFreeZone) && (
        <button
          onClick={onClear}
          className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2 rounded-lg text-sm transition"
        >
          Netejar capes
        </button>
      )}

      {progress && (
        <div className="p-2 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-700 animate-pulse">
          {progress}
        </div>
      )}

      {error && (
        <div className="p-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
          Error: {error}
        </div>
      )}

      {/* Legend */}
      <div className="mt-2 border-t pt-3 flex flex-col gap-2 text-xs text-gray-600">
        <p className="font-semibold">Llegenda</p>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded bg-red-400 opacity-60 flex-shrink-0"></span>
          <span>Zona d'exclusió (buffer)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded bg-green-500 opacity-60 flex-shrink-0"></span>
          <span>Zona apta (lliure)</span>
        </div>
      </div>
    </div>
  );
}
