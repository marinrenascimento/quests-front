import { Redirect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { ConfirmModal } from '@/components/organisms/ConfirmModal';
import { ProfileTemplate } from '@/components/templates/ProfileTemplate';
import { BACK_LABEL } from '@/constants/helpContent';
import {
  DISCARD_PROFILE_CONFIRM_CONTENT,
  LOGOUT_CONFIRM_CONTENT,
  PROFILE_CONTENT,
} from '@/constants/profile';
import { useLeaveConfirm } from '@/hooks/useLeaveConfirm';
import { useProfileForm } from '@/hooks/useProfileForm';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';
import { useUser } from '@/hooks/useUser';

/** Modal aberto na tela */
type ConfirmKind = 'leave' | 'logout';

/**
 * Perfil, aberto pela pílula do TopBar (regras: RN-330 a RN-342). Fica por cima das abas, na pilha
 * raiz: a tela de origem continua como estava, e o voltar retorna para ela.
 */
export default function ProfileScreen() {
  const router = useRouter();
  const user = useUser();
  const form = useProfileForm();
  const guard = useSubmitGuard();
  const [confirm, setConfirm] = useState<ConfirmKind | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const hideToast = useCallback(() => setToastMessage(null), []);
  const openLeaveConfirm = useCallback(() => setConfirm('leave'), []);
  // Voltar do Android e gesto: perguntam só com alteração não salva
  useLeaveConfirm({ enabled: form.hasChanges, onRequestLeave: openLeaveConfirm });

  const leave = () => {
    // Volta para a tela de baixo; aberta sem histórico (ex.: link direto), vai para a Home
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const closeConfirm = () => setConfirm(null);

  // Sem deixar o app na pilha: depois do login, não dá para "voltar" para a conta anterior
  const goToLogin = () => {
    router.dismissAll();
    router.replace('/login');
  };

  // Exige login, como as abas: aberto direto (ex.: recarregar /perfil no navegador), espera a
  // sessão guardada; sem sessão, vai para o login (RN-002)
  if (!user.sessionChecked) return null;
  if (!user.token) return <Redirect href="/login" />;

  return (
    <>
      <ProfileTemplate
        content={PROFILE_CONTENT}
        form={form}
        onSaveAccount={() =>
          guard(async () => {
            if (await form.saveAccount()) {
              setToastMessage(PROFILE_CONTENT.accountSavedToast);
            }
          })
        }
        onSavePassword={() =>
          guard(async () => {
            if (await form.savePassword()) {
              setToastMessage(PROFILE_CONTENT.passwordSavedToast);
            }
          })
        }
        onLogout={() => setConfirm('logout')}
        toastMessage={toastMessage}
        onToastHide={hideToast}
        // Sem alteração, não há nada a perder: sai direto
        onBack={form.hasChanges ? openLeaveConfirm : leave}
        backLabel={BACK_LABEL}
      />
      <ConfirmModal
        visible={confirm === 'leave'}
        title={DISCARD_PROFILE_CONFIRM_CONTENT.title}
        confirmLabel={DISCARD_PROFILE_CONFIRM_CONTENT.confirmLabel}
        cancelLabel={DISCARD_PROFILE_CONFIRM_CONTENT.cancelLabel}
        // Fecha antes de navegar, para o modal não aparecer durante a troca de tela
        onConfirm={() => {
          closeConfirm();
          leave();
        }}
        onCancel={closeConfirm}
      />
      <ConfirmModal
        visible={confirm === 'logout'}
        title={LOGOUT_CONFIRM_CONTENT.title}
        confirmLabel={LOGOUT_CONFIRM_CONTENT.confirmLabel}
        cancelLabel={LOGOUT_CONFIRM_CONTENT.cancelLabel}
        onConfirm={() => {
          closeConfirm();
          // Apaga o token guardado: o próximo acesso pede login de novo (RN-002)
          user.signOut();
          goToLogin();
        }}
        onCancel={closeConfirm}
      />
    </>
  );
}
