import { useState, useEffect, useRef, useMemo } from 'react';
import { fetchFarms, fetchDistinctValues } from '../api/granjes';

// Maps UI filter keys → real API field names
export const FILTER_API_MAP = {
  estat_explotacio: 'estat_explotaci_',
  provincia: 'demarcaci_territorial',
  comarca: 'comarca',
  municipi: 'municipi',
  tipus_explotacio: 'tipus_explotaci',
  especie: 'esp_cie',
};

// UI keys in display order
const FILTER_FIELDS = Object.keys(FILTER_API_MAP);

const DEBOUNCE_MS = 350;

export function useFarms(filters) {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);
  const timerRef = useRef(null);

  const filterKey = useMemo(() => JSON.stringify(filters), [filters]);

  useEffect(() => {
    // Debounce API calls so rapid filter changes don't spam requests
    clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      if (abortRef.current) abortRef.current.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;

      setLoading(true);
      setError(null);

      fetchFarms(filters, ctrl.signal)
        .then((data) => {
          if (!ctrl.signal.aborted) {
            setFarms(data);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (!ctrl.signal.aborted) {
            setError(err.message);
            setLoading(false);
          }
        });
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timerRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [filterKey]);

  return { farms, loading, error };
}

export function useFilterOptions() {
  const [options, setOptions] = useState({});

  useEffect(() => {
    Promise.all(
      FILTER_FIELDS.map((uiKey) => {
        const apiField = FILTER_API_MAP[uiKey];
        return fetchDistinctValues(apiField).then((vals) => [uiKey, vals]);
      })
    )
      .then((entries) => setOptions(Object.fromEntries(entries)))
      .catch(() => {});
  }, []);

  return options;
}
