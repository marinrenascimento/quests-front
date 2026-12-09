import { Redirect } from 'expo-router';

import { useUser } from '@/hooks/useUser';

// Primeira tela do app: com sessão guardada ("Lembrar de Mim") e ainda válida, vai direto para a
// Home; senão, para o login (RN-001, RN-002). Quem abre a sessão guardada é o UserProvider.
export default function Index() {
  const { token, sessionChecked } = useUser();

  if (!sessionChecked) return null;
  return <Redirect href={token ? '/(tabs)' : '/login'} />;
}
