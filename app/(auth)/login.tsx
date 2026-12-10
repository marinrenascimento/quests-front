import { router, useLocalSearchParams } from 'expo-router';

import { AuthHeader } from '@/components/organisms/AuthHeader';
import { AuthLayout } from '@/components/organisms/AuthLayout';
import { ConfirmModal } from '@/components/organisms/ConfirmModal';
import { LoginForm } from '@/components/organisms/LoginForm';
import { SUPPORT_CONTENT } from '@/constants/helpContent';
import { useLogin } from '@/hooks/useLogin';
import { useSupportModal } from '@/hooks/useSupportModal';

export default function LoginScreen() {
  const support = useSupportModal(SUPPORT_CONTENT.modal);
  // Vindo do cadastro, o "Lembrar de Mim" começa como ficou lá (RN-005)
  const { remember } = useLocalSearchParams<{ remember?: string }>();
  // Usuário e senha conferidos no back: a sessão abre e o layout de (auth) leva à Home, sem deixar
  // o login na pilha (RN-004)
  const { login, fieldErrors, generalError, clearGeneralError } = useLogin();

  return (
    <AuthLayout header={<AuthHeader heightRatio={0.42} />}>
      <LoginForm
        onSubmit={login}
        serverErrors={fieldErrors}
        defaultRemember={remember !== '0'}
        onRegisterPress={() => router.push('/register')}
        onForgotPasswordPress={support.open}
      />
      <ConfirmModal {...support.modalProps} />
      <ConfirmModal
        visible={generalError !== null}
        title="Não Foi Possível Entrar"
        description={generalError ?? undefined}
        confirmLabel="Entendi"
        onConfirm={clearGeneralError}
        onCancel={clearGeneralError}
      />
    </AuthLayout>
  );
}
