import { useCallback, useRef } from 'react';

/**
 * Evita enviar a mesma ação duas vezes (ex.: dois toques em "Salvar"): enquanto a anterior não
 * terminar, um novo `run` não faz nada.
 */
export function useSubmitGuard() {
  const running = useRef(false);

  return useCallback(async (action: () => Promise<void>) => {
    if (running.current) return;
    running.current = true;
    try {
      await action();
    } finally {
      running.current = false;
    }
  }, []);
}
