import { apiRequest } from '@/utils/api';

/** Usuário como o back devolve (sanitizeUser: nunca traz a senha) */
export type ApiUser = {
  id: string;
  name: string;
  username: string;
  email: string;
  role: string;
  coins: number;
  level: number;
  tier: string;
  avatarId: string;
  backgroundId: string | null;
  streakDays: number;
  twoFactorEnabled: boolean;
};

export type LoginResponse = {
  accessToken: string;
  tokenType: 'Bearer';
  user: ApiUser;
};

/** POST /auth/login: confere usuário e senha. "Lembrar de Mim" dá um token mais longo (RN-005). */
export function loginRequest(values: { username: string; password: string; remember: boolean }) {
  return apiRequest<LoginResponse>('/auth/login', { method: 'POST', body: values });
}

/** GET /me: dados do usuário dono do token. Falha com 401 se o token venceu ou a conta não existe. */
export function fetchMe(token: string) {
  return apiRequest<ApiUser>('/me', { token });
}
