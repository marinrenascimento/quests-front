import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Um item mostrado por vez, que some sozinho depois de `durationMs` (ex.: o balão de uma barra).
 * Mostrar de novo o mesmo item recomeça o tempo; mostrar outro troca o item e recomeça o tempo.
 */
export function useAutoHide<T>(durationMs: number) {
  const [active, setActive] = useState<T | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const show = useCallback(
    (item: T) => {
      clearTimer();
      setActive(item);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setActive(null);
      }, durationMs);
    },
    [durationMs],
  );

  // Saiu da tela: o tempo não dispara depois
  useEffect(() => clearTimer, []);

  return { active, show };
}
