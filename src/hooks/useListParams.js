import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Keeps list filters (page, search, ...) in the URL so a refresh or the back button restores them.
 *
 *   const [params, setParams] = useListParams({ page: 1, search: '' });
 *   setParams({ search: 'dune', page: 1 });
 *
 * `defaults` MUST be a constant defined outside the component.
 * Values equal to their default are removed from the URL to keep it clean.
 */
export function useListParams(defaults) {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo(() => {
    const result = { ...defaults };
    Object.keys(defaults).forEach((key) => {
      const raw = searchParams.get(key);
      if (raw === null) return;
      result[key] = typeof defaults[key] === 'number' ? Number(raw) || defaults[key] : raw;
    });
    return result;
  }, [searchParams, defaults]);

  const setParams = useCallback(
    (patch) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          Object.entries(patch).forEach(([key, value]) => {
            const isEmpty = value === undefined || value === null || value === '' || value === defaults[key];
            if (isEmpty) next.delete(key);
            else next.set(key, String(value));
          });
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams, defaults],
  );

  return [params, setParams];
}
