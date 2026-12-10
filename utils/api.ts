import { API_URL } from '@/constants/api';

/** Erro devolvido pelo back no formato { error: { code, message, fields? } } */
export class ApiError extends Error {
  status: number;
  code: string;
  /** Mensagem por campo (ex.: { email: 'Esse E-mail Já Está em Uso.' }) */
  fields: Record<string, string>;

  constructor(status: number, code: string, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

/** Sem conexão com o servidor (sem internet, ou o servidor ainda subindo) (RN-015) */
const NETWORK_ERROR_MESSAGE =
  'Não Foi Possível Conectar ao Servidor. Ele Pode Estar Iniciando: Tente Novamente em Alguns Segundos.';
/** O servidor não respondeu dentro do TIMEOUT_MS (RN-015) */
const TIMEOUT_MESSAGE = 'Servidor Iniciando. Tente Novamente em Alguns Segundos.';
export const UNEXPECTED_ERROR_MESSAGE = 'Erro Inesperado. Tente Novamente.';

/**
 * Sem resposta neste tempo, desiste e avisa. O servidor gratuito do Render dorme quando fica parado e
 * leva até 1 minuto para acordar: a primeira requisição espera esse tempo e não pode ser derrubada.
 */
const TIMEOUT_MS = 75000;

/** Tamanho de cada página nas listas do back (o máximo que ele aceita) */
const PAGE_SIZE = 100;

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
};

/**
 * Chamado quando uma requisição com token recebe 401 (token vencido ou conta excluída): o
 * UserProvider encerra a sessão e volta para o login
 */
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

/** Mensagem de um erro qualquer, para mostrar ao usuário */
export function errorMessage(err: unknown): string {
  return err instanceof ApiError ? err.message : UNEXPECTED_ERROR_MESSAGE;
}

/** Chama a API do back. Lança ApiError quando a resposta não é 2xx ou o servidor não responde. */
export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, token }: RequestOptions = {},
): Promise<T> {
  let response: Response;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const message = controller.signal.aborted ? TIMEOUT_MESSAGE : NETWORK_ERROR_MESSAGE;
    throw new ApiError(0, 'NETWORK_ERROR', message);
  } finally {
    clearTimeout(timeout);
  }

  // 204: sem corpo
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const error = data?.error;
    if (response.status === 401 && token) {
      onUnauthorized?.();
    }
    throw new ApiError(
      response.status,
      error?.code ?? 'UNKNOWN_ERROR',
      error?.message ?? UNEXPECTED_ERROR_MESSAGE,
      error?.fields ?? {},
    );
  }
  return data as T;
}

type Page<T> = { items: T[]; nextCursor: string | null };

/** Busca todas as páginas de uma lista do back ({ items, nextCursor }) */
export async function apiGetAll<T>(path: string, token: string | null): Promise<T[]> {
  const items: T[] = [];
  const separator = path.includes('?') ? '&' : '?';
  let cursor: string | null = null;
  do {
    const query: string = `${separator}limit=${PAGE_SIZE}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
    const page: Page<T> = await apiRequest<Page<T>>(`${path}${query}`, { token });
    items.push(...page.items);
    cursor = page.nextCursor;
  } while (cursor);
  return items;
}
