import React, { useState } from 'react';

const CAP_SLIDER_FIELDS = [
  { key: 'cap_femelles',              label: 'Femelles',         max: 150000 },
  { key: 'cap_mascles',              label: 'Mascles',          max: 45000  },
  { key: 'cap_engreix',              label: 'Engreix',          max: 720000 },
  { key: 'cap_cria',                 label: 'Cria',             max: 20000  },
  { key: 'capacitat_animals_1_any',  label: 'Animals <1 any',   max: 3050   },
  { key: 'capacitat_an_6m_no_repr',  label: 'Animals <6m',      max: 175    },
];

function logToVal(pos, max) {
  if (pos <= 0) return 0;
  return Math.round(Math.exp((pos / 100) * Math.log(max + 1)) - 1);
}
function valToLog(val, max) {
  if (!val || val <= 0) return 0;
  return Math.round((Math.log(val + 1) / Math.log(max + 1)) * 100);
}
function fmt(n) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}k`;
  return String(n);
}

function CapSlider({ fieldKey, label, max, minValue, onChange }) {
  const pos = valToLog(minValue || 0, max);
  const handleChange = (e) => {
    const newVal = logToVal(Number(e.target.value), max);
    onChange(fieldKey + '_gte', newVal > 0 ? newVal : undefined);
  };
  const active = minValue > 0;
  return (
    <div className="py-0.5">
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-xs text-gray-600">{label}</span>
        <span className={`text-xs font-semibold tabular-nums ${active ? 'text-blue-600' : 'text-gray-300'}`}>
          {active ? `\u2265\u00a0${fmt(minValue)}` : 'Tots'}
        </span>
      </div>
      <input
        type="range" min={0} max={100} step={1} value={pos}
        onChange={handleChange}
        className="w-full cursor-pointer"
        style={{ accentColor: active ? '#3b82f6' : '#d1d5db' }}
      />
      <div className="flex justify-between text-[10px] text-gray-300 -mt-0.5">
        <span>0</span><span>{fmt(max)}</span>
      </div>
    </div>
  );
}

const BASIC_FIELDS = [
  { key: 'estat_explotacio', label: 'Estat' },
  { key: 'provincia', label: 'Demarcació' },
  { key: 'comarca', label: 'Comarca' },
  { key: 'municipi', label: 'Municipi' },
  { key: 'tipus_explotacio', label: 'Tipus' },
];

function Select({ label, name, value, options, onChange }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
      <select
        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
      >
        <option value="all">Tots</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

function MultiSelect({ label, name, selected, options, onChange }) {
  const [open, setOpen] = useState(false);
  const selCount = selected.length;

  const toggle = (val) => {
    const next = selected.includes(val)
      ? selected.filter((v) => v !== val)
      : [...selected, val].sort((a, b) => a.localeCompare(b, 'ca'));
    onChange(name, next);
  };

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm text-left focus:outline-none focus:ring-2 focus:ring-blue-400 transition flex justify-between items-center"
      >
        <span className={selCount === 0 ? 'text-gray-400' : 'text-gray-800'}>
          {selCount === 0 ? 'Totes' : `${selCount} seleccionades`}
        </span>
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${open ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="border border-gray-200 rounded-lg bg-white max-h-52 overflow-y-auto shadow-sm">
          {options.map((o) => (
            <label
              key={o}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selected.includes(o)}
                onChange={() => toggle(o)}
                className="accent-blue-500 flex-shrink-0"
              />
              <span className="text-sm text-gray-700 leading-tight">{o}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FilterPanel({ filters, onChange, options, farmCount, loading }) {
  const handleChange = (key, val) => {
    if (key === 'especie') {
      onChange({ ...filters, especie: val.length > 0 ? val : undefined });
    } else {
      onChange({ ...filters, [key]: val === 'all' ? undefined : val });
    }
  };

  const handleReset = () => {
    const reset = {};
    BASIC_FIELDS.forEach(({ key }) => (reset[key] = undefined));
    reset.especie = undefined;
    CAP_SLIDER_FIELDS.forEach(({ key }) => (reset[key + '_gte'] = undefined));
    onChange(reset);
  };

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-gray-800">Filtres</h2>
        <button
          onClick={handleReset}
          className="text-xs text-blue-500 hover:text-blue-700 underline"
        >
          Reinicia
        </button>
      </div>

      {BASIC_FIELDS.map(({ key, label }) => (
        <Select
          key={key}
          label={label}
          name={key}
          value={filters[key] || 'all'}
          options={options[key] || []}
          onChange={handleChange}
        />
      ))}

      <MultiSelect
        label="Espècie"
        name="especie"
        selected={filters.especie || []}
        options={options.especie || []}
        onChange={handleChange}
      />

      {/* Capacity sliders */}
      <details className="group">
        <summary className="flex items-center justify-between cursor-pointer select-none list-none">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Capacitats mínimes</span>
          <svg className="w-3.5 h-3.5 text-gray-400 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </summary>
        <div className="mt-2 flex flex-col gap-1.5 bg-gray-50 rounded-lg p-3">
          {CAP_SLIDER_FIELDS.map(({ key, label, max }) => (
            <CapSlider
              key={key}
              fieldKey={key}
              label={label}
              max={max}
              minValue={filters[key + '_gte'] || 0}
              onChange={handleChange}
            />
          ))}
        </div>
      </details>

      <div className="mt-2 p-3 bg-blue-50 rounded-lg text-center">
        {loading ? (
          <span className="text-sm text-blue-500 animate-pulse">Carregant...</span>
        ) : (
          <span className="text-sm font-semibold text-blue-700">
            {farmCount} explotació{farmCount !== 1 ? 'ns' : ''}
          </span>
        )}
      </div>
    </div>
  );
}

