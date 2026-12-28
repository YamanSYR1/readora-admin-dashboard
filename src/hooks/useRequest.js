import { useCallback, useEffect, useRef, useState } from 'react';

//بحدث حالة الطلب (loading, data, error) وبعيدها مع دالة لإعادة تحميل البيانات
export function useRequest(requestFn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  const requestRef = useRef(requestFn);
  requestRef.current = requestFn;

  useEffect(() => {
    let cancelled = false;
    setState((current) => ({ ...current, loading: true, error: null }));

    requestRef
      .current()
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState((current) => ({ ...current, loading: false, error }));
      });

    return () => {
      cancelled = true;
    };
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((value) => value + 1), []);

  return { ...state, reload };
}
