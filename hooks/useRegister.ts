import { useRef, useState } from 'react';

import type { RegisterValues } from '@/components/organisms/RegisterForm';
import { ApiError, apiRequest } from '@/utils/api';

/** Erros por campo vindos do back (nome, usuário, e-mail ou senha) */
export type RegisterServerErrors = Partial<Record<'name' | 'username' | 'email' | 'password', string>>;

const FORM_FIELDS = ['name', 'username', 'email', 'password'] as const;

/**
 * Cria a conta no back (POST /auth/register, tabela users). Erros de um campo aparecem abaixo
 * dele no formulário; os outros (sem conexão, erro do servidor) ficam em generalError, para
 * mostrar num aviso. Ignora um novo envio enquanto o anterior não terminar.
 */
export function useRegister(onSuccess: (values: RegisterValues) => void) {
  const [fieldErrors, setFieldErrors] = useState<RegisterServerErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const submitting = useRef(false);

  async function register(values: RegisterValues) {
    if (submitting.current) return;
    submitting.current = true;
    setFieldErrors({});

    try {
      // "Lembrar de Mim" não vai para o cadastro: o app o leva para o login (RN-005)
      await apiRequest('/auth/register', {
        method: 'POST',
        body: {
          name: values.name,
          username: values.username,
          email: values.email,
          password: values.password,
        },
      });
      onSuccess(values);
    } catch (err) {
      const error = err instanceof ApiError ? err : null;
      const nextFieldErrors: RegisterServerErrors = {};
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
    register,
    fieldErrors,
    generalError,
    clearGeneralError: () => setGeneralError(null),
  };
}
