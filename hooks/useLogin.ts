import { useRef, useState } from 'react';

import type { LoginValues } from '@/components/organisms/LoginForm';
import { useUser } from '@/hooks/useUser';
import { ApiError } from '@/utils/api';
import { loginRequest } from '@/utils/authApi';

/** Erros por campo vindos do back (usuário ou senha) */
export type LoginServerErrors = Partial<Record<'username' | 'password', string>>;

const FORM_FIELDS = ['username', 'password'] as const;

/**
 * Confere usuário e senha no back (POST /auth/login) e abre a sessão no UserProvider, guardando o
 * token se "Lembrar de Mim" estiver marcado (RN-004, RN-005). Erros de um campo aparecem abaixo
 * dele; os outros (usuário ou senha incorretos, sem conexão) ficam em generalError, para mostrar
 * num aviso. Ignora um novo envio enquanto o anterior não terminar.
 */
export function useLogin(onSuccess?: () => void) {
  const { signIn } = useUser();
  const [fieldErrors, setFieldErrors] = useState<LoginServerErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const submitting = useRef(false);

  async function login(values: LoginValues) {
    if (submitting.current) return;
    submitting.current = true;
    setFieldErrors({});

    try {
      const session = await loginRequest(values);
      await signIn(session, values.remember);
      // Com a sessão aberta, o layout de (auth) já leva à Home; onSuccess é para um passo a mais
      onSuccess?.();
    } catch (err) {
      const error = err instanceof ApiError ? err : null;
      const nextFieldErrors: LoginServerErrors = {};
      for (const field of FORM_FIELDS) {
        const message = error?.fields[field];
        if (message) nextFieldErrors[field] = message;
      }

      if (Object.keys(nextFieldErrors).length > 0) {
        setFieldErrors(nextFieldErrors);
      } else {
        setGeneralError(error?.message ?? 'Erro Inesperado. Tente Novamente.');
      }
    } finally {
      submitting.current = false;
    }
  }

  return {
    login,
    fieldErrors,
    generalError,
    clearGeneralError: () => setGeneralError(null),
  };
}
