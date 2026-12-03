// No navegador o expo-secure-store não funciona: o token fica no localStorage.
const TOKEN_KEY = 'quests.accessToken';

export async function getStoredToken(): Promise<string | null> {
  return localStorage.getItem(TOKEN_KEY);
}

export async function storeToken(token: string): Promise<void> {
  localStorage.setItem(TOKEN_KEY, token);
}

export async function clearStoredToken(): Promise<void> {
  localStorage.removeItem(TOKEN_KEY);
}
