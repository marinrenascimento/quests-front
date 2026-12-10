import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { ConfirmModal } from '@/components/organisms/ConfirmModal';
import { DetailsEditTemplate } from '@/components/templates/DetailsEditTemplate';
import {
  DECK_DESCRIPTION_MAX_LENGTH,
  DISCARD_DECK_EDIT_CONFIRM_CONTENT,
  EDIT_DECK_CONTENT,
} from '@/constants/decks';
import { BACK_LABEL } from '@/constants/helpContent';
import { useDecks } from '@/hooks/useDecks';
import { useDetailsEditForm } from '@/hooks/useDetailsEditForm';
import { useLeaveConfirm } from '@/hooks/useLeaveConfirm';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';

/** Editar Deck, aberto pela caneta do cabeçalho de Cards do Deck (RN-380) */
export default function EditDeckScreen() {
  const router = useRouter();
  const { deckId } = useLocalSearchParams<{ deckId: string }>();
  const { decks, updateDeck } = useDecks();
  const guard = useSubmitGuard();
  const deck = decks.find((item) => item.id === deckId);
  // Os campos começam com o nome e a descrição atuais
  const form = useDetailsEditForm({
    initialValues: { name: deck?.title ?? '', description: deck?.description ?? '' },
    nameRequiredMessage: EDIT_DECK_CONTENT.nameRequired,
  });
  const [confirmVisible, setConfirmVisible] = useState(false);
  const openConfirm = useCallback(() => setConfirmVisible(true), []);
  // Voltar do Android e gesto: perguntam só com alteração não salva
  useLeaveConfirm({ enabled: form.hasChanges, onRequestLeave: openConfirm });

  const handleLeave = () => {
    // Volta para Cards do Deck; aberta sem histórico (ex.: link direto), vai para ele
    if (router.canDismiss()) {
      router.back();
    } else {
      router.replace({ pathname: '/(tabs)/decks/[deckId]', params: { deckId } });
    }
  };

  // Seta e "Cancelar": sem alteração, saem direto; com alteração não salva, perguntam antes
  const requestLeave = form.hasChanges ? openConfirm : handleLeave;

  return (
    <>
      <DetailsEditTemplate
        content={EDIT_DECK_CONTENT}
        description={{
          label: EDIT_DECK_CONTENT.descriptionLabel,
          placeholder: EDIT_DECK_CONTENT.descriptionPlaceholder,
          maxLength: DECK_DESCRIPTION_MAX_LENGTH,
        }}
        form={form}
        onSave={() => {
          const values = form.submit();
          if (values && deck) {
            // Salva no back; Meus Decks e Cards do Deck já leem o nome novo da mesma fonte. Com
            // erro, o aviso aparece e os campos continuam como estavam.
            guard(async () => {
              const saved = await updateDeck(deck.id, {
                title: values.name,
                description: values.description,
              });
              if (saved) handleLeave();
            });
          }
        }}
        onCancel={requestLeave}
        onBack={requestLeave}
        notFoundMessage={deck ? undefined : EDIT_DECK_CONTENT.notFoundMessage}
        backLabel={BACK_LABEL}
      />
      <ConfirmModal
        visible={confirmVisible}
        title={DISCARD_DECK_EDIT_CONFIRM_CONTENT.title}
        confirmLabel={DISCARD_DECK_EDIT_CONFIRM_CONTENT.confirmLabel}
        cancelLabel={DISCARD_DECK_EDIT_CONFIRM_CONTENT.cancelLabel}
        // Fecha antes de navegar; as alterações são descartadas
        onConfirm={() => {
          setConfirmVisible(false);
          handleLeave();
        }}
        onCancel={() => setConfirmVisible(false)}
      />
    </>
  );
}
