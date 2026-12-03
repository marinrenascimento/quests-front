import { router } from 'expo-router';

import { AuthHeader } from '@/components/organisms/AuthHeader';
import { AuthLayout } from '@/components/organisms/AuthLayout';
import { ConfirmModal } from '@/components/organisms/ConfirmModal';
import { LoginForm } from '@/components/organisms/LoginForm';
import { SUPPORT_CONTENT } from '@/constants/helpContent';
import { useLogin } from '@/hooks/useLogin';
import { useSupportModal } from '@/hooks/useSupportModal';

export default function LoginScreen() {
  const support = useSupportModal(SUPPORT_CONTENT.modal);
  // Usuário e senha conferidos no back: vai para a Home sem deixar o login na pilha (RN-004)
  const { login, fieldErrors, generalError, clearGeneralError } = useLogin(() =>
    router.replace('/(tabs)'),
  );

  return (
    <AuthLayout header={<AuthHeader heightRatio={0.42} />}>
      <LoginForm
        onSubmit={login}
        serverErrors={fieldErrors}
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
