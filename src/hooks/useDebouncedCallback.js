import { useRef, useCallback } from 'react';

export function useDebouncedCallback(fn, delay = 400) {
  const t = useRef(null);
  return useCallback(
    (...args) => {
      if (t.current) clearTimeout(t.current);
      t.current = setTimeout(() => fn(...args), delay);
    },
    [fn, delay],
  );
}
