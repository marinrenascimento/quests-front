import { router } from 'expo-router';

import { AuthHeader } from '@/components/organisms/AuthHeader';
import { AuthLayout } from '@/components/organisms/AuthLayout';
import { ConfirmModal } from '@/components/organisms/ConfirmModal';
import { RegisterForm } from '@/components/organisms/RegisterForm';
import { SUPPORT_CONTENT } from '@/constants/helpContent';
import { useRegister } from '@/hooks/useRegister';
import { useSupportModal } from '@/hooks/useSupportModal';

export default function RegisterScreen() {
  const support = useSupportModal(SUPPORT_CONTENT.modal);

  function goToLogin() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/login');
    }
  }

  // Conta criada no back (tabela users): volta para o login (RN-007), com o "Lembrar de Mim" como
  // ficou no cadastro (RN-005). dismissTo volta para o login que está por baixo, sem empilhar outro.
  const { register, fieldErrors, generalError, clearGeneralError } = useRegister(({ remember }) => {
    const href = { pathname: '/login', params: { remember: remember ? '1' : '0' } } as const;
    if (router.canGoBack()) {
      router.dismissTo(href);
    } else {
      router.replace(href);
    }
  });

  return (
    <AuthLayout header={<AuthHeader heightRatio={0.4} />}>
      <RegisterForm
        onSubmit={register}
        serverErrors={fieldErrors}
        onLoginPress={goToLogin}
        onForgotPasswordPress={support.open}
      />
      <ConfirmModal {...support.modalProps} />
      <ConfirmModal
        visible={generalError !== null}
        title="Não Foi Possível Criar a Conta"
        description={generalError ?? undefined}
        confirmLabel="Entendi"
        onConfirm={clearGeneralError}
        onCancel={clearGeneralError}
      />
    </AuthLayout>
  );
}
