import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';

import { useUser } from '@/hooks/useUser';

// Primeira tela do app: com sessão guardada ("Lembrar de Mim") e ainda válida, vai direto para a
// Home; senão, para o login (RN-001, RN-002).
export default function Index() {
  const { restoreSession } = useUser();
  const [target, setTarget] = useState<'/(tabs)' | '/login' | null>(null);

  useEffect(() => {
    let active = true;
    restoreSession()
      .catch(() => false)
      .then((restored) => {
        if (active) setTarget(restored ? '/(tabs)' : '/login');
      });
    return () => {
      active = false;
    };
  }, [restoreSession]);

  if (!target) return null;
  return <Redirect href={target} />;
}
