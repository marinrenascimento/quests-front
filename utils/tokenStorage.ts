import * as SecureStore from 'expo-secure-store';

/** Token da sessão com "Lembrar de Mim" (RN-002, RN-005), guardado no cofre do aparelho */
const TOKEN_KEY = 'quests.accessToken';

export function getStoredToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export function storeToken(token: string): Promise<void> {
  return SecureStore.setItemAsync(TOKEN_KEY, token);
}

export function clearStoredToken(): Promise<void> {
  return SecureStore.deleteItemAsync(TOKEN_KEY);
}
