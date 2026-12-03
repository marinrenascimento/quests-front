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

  // Conta criada no back (tabela users): volta para o login (RN-007)
  const { register, fieldErrors, generalError, clearGeneralError } = useRegister(goToLogin);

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
