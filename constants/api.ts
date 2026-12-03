import Constants from 'expo-constants';

/** Porta padrão da API (PORT no .env do back) */
const API_PORT = 3000;

/**
 * Endereço do back. Ordem de escolha:
 * 1. EXPO_PUBLIC_API_URL no .env do front (ex.: http://192.168.0.15:3000), se definida;
 * 2. o IP do PC que está rodando o `npx expo start` (o Expo Go já conhece esse IP), na porta 3000;
 * 3. localhost, que só funciona no navegador do próprio PC.
 */
function resolveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, '');

  // hostUri vem como "192.168.0.15:8081" (IP do PC + porta do Metro)
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (host) return `http://${host}:${API_PORT}`;

  return `http://localhost:${API_PORT}`;
}

export const API_URL = resolveApiUrl();
