import { useCallback, useEffect, useState } from 'react';

import { useErrorNotice } from '@/hooks/useErrorNotice';
import { useUser } from '@/hooks/useUser';
import { apiRequest } from '@/utils/api';

/**
 * Busca um dado do back (GET) com o token da sessão, ao montar e sempre que o caminho mudar.
 * `data` é null enquanto carrega (ou se falhou: o erro aparece no aviso). Sem caminho, não busca.
 */
export function useApiQuery<T>(path: string | null) {
  const { token } = useUser();
  const { showError } = useErrorNotice();
  const [data, setData] = useState<T | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path || !token) return;
    let active = true;
    apiRequest<T>(path, { token })
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) showError(err);
      });
    return () => {
      active = false;
    };
  }, [path, token, version, showError]);

  return {
    data,
    /** Busca de novo (mantém o dado anterior até chegar o novo) */
    reload: useCallback(() => setVersion((current) => current + 1), []),
  };
}
