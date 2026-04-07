import React from 'react';

function Row({ label, value }) {
  if (!value) return null;
  return (
    <tr>
      <td className="text-gray-500 pr-3 py-0.5 text-xs align-top whitespace-nowrap">{label}</td>
      <td className="text-gray-800 font-medium text-xs">{value}</td>
    </tr>
  );
}

function Badge({ text, color = 'blue' }) {
  const classes = {
    green: 'bg-green-100 text-green-700',
    red: 'bg-red-100 text-red-700',
    yellow: 'bg-yellow-100 text-yellow-700',
    blue: 'bg-blue-100 text-blue-700',
    gray: 'bg-gray-100 text-gray-600',
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${classes[color] || classes.blue}`}>
      {text}
    </span>
  );
}

function getStatColor(estat) {
  const e = (estat || '').toLowerCase();
  if (e.includes('activa')) return 'green';
  if (e.includes('inactiva')) return 'yellow';
  if (e.includes('baixa')) return 'red';
  return 'gray';
}

// All capacity fields with human-readable labels
const CAPACITAT_FIELDS = [
  { key: 'capacitat_productiva',            label: 'Grup capacit.' },
  { key: 'total_ub',                         label: 'Total UB' },
  { key: 'cap_ponedores',                    label: 'Ponedores' },
  { key: 'cap_femelles',                     label: 'Femelles' },
  { key: 'capacitat_altres_femelles',        label: 'Altres femelles' },
  { key: 'cap_mascles',                      label: 'Mascles' },
  { key: 'cap_cria',                         label: 'Cria' },
  { key: 'capacitat_animals_1_any',          label: 'Animals <1 any' },
  { key: 'cap_reposici_',                    label: 'Reposició' },
  { key: 'capacitat_braves_24',              label: 'Braves 2-4 anys' },
  { key: 'capacitat_animals_1_any_i_2_anys', label: 'Animals 1-2 anys' },
  { key: 'cap_engreix',                      label: 'Engreix' },
  { key: 'cap_recria',                       label: 'Recria' },
  { key: 'capacitat_transici_',              label: 'Transició' },
  { key: 'cap_estant',                       label: 'Estant' },
  { key: 'cap_transhumant',                  label: 'Transhumant' },
  { key: 'capacitat_an_6m_no_repr',          label: 'An. <6m no repr.' },
  { key: 'caps_ous',                         label: 'Caps/Ous' },
  { key: 'cap_n_m_total_animals',            label: 'Total animals' },
  { key: 'total_cap_ponedores',              label: 'Total ponedores' },
];

function fmtDist(m) {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
}

export default function FarmPopup({ farm, nearbyBySpecies }) {
  const {
    codi_rega,
    marca_oficial,
    nom_explotaci,
    esp_cie,
    estat_explotaci_,
    tipus_explotaci,
    municipi,
    comarca,
    demarcaci_territorial,
    adre_a_explotaci,
    servei_territorial,
  } = farm;

  const capacitatRows = CAPACITAT_FIELDS.filter(({ key }) => {
    const v = farm[key];
    return v !== undefined && v !== null && v !== '' && Number(v) > 0;
  });

  const distEntries = nearbyBySpecies
    ? Object.entries(nearbyBySpecies).sort((a, b) => a[1] - b[1])
    : [];

  return (
    <div className="min-w-[240px] max-w-[300px]">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <p className="font-bold text-gray-900 text-sm leading-tight">{esp_cie}</p>
          <p className="text-xs text-gray-500">{codi_rega || marca_oficial}</p>
        </div>
        <Badge text={estat_explotaci_} color={getStatColor(estat_explotaci_)} />
      </div>

      <table className="w-full mb-2">
        <tbody>
          <Row label="Nom explot." value={nom_explotaci} />
          <Row label="Tipus" value={tipus_explotaci} />
          <Row label="Municipi" value={municipi} />
          <Row label="Comarca" value={comarca} />
          <Row label="Demarcació" value={demarcaci_territorial || servei_territorial} />
          {adre_a_explotaci && <Row label="Adreça" value={adre_a_explotaci} />}
        </tbody>
      </table>

      {capacitatRows.length > 0 && (
        <div className="border-t pt-2 mt-1">
          <p className="text-xs font-semibold text-gray-600 mb-1">Capacitats</p>
          <table className="w-full">
            <tbody>
              {capacitatRows.map(({ key, label }) => (
                <Row key={key} label={label} value={String(farm[key])} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {distEntries.length > 0 && (
        <div className="border-t pt-2 mt-1">
          <p className="text-xs font-semibold text-gray-600 mb-1">Distàncies properes</p>
          <table className="w-full">
            <tbody>
              {distEntries.map(([sp, d]) => (
                <Row key={sp} label={sp} value={fmtDist(d)} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

