import { Redirect, Stack } from 'expo-router';

import { useUser } from '@/hooks/useUser';

/**
 * Login e cadastro. Com sessão aberta (a guardada pelo "Lembrar de Mim" ou a do login que acabou de
 * dar certo), não mostra o login: vai para a Home com replace, sem deixar o login na pilha
 * (RN-002, RN-004). Vale também ao abrir direto /login ou /register (ex.: recarregar a página no
 * navegador ou um link). Antes de conferir a sessão guardada, não mostra nada, para o login não
 * piscar.
 */
export default function AuthLayoutRoute() {
  const { token, sessionChecked } = useUser();

  if (!sessionChecked) return null;
  if (token) return <Redirect href="/(tabs)" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
