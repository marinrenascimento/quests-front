import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';

import { ConfirmModal } from '@/components/organisms/ConfirmModal';
import { StudySessionTemplate } from '@/components/templates/StudySessionTemplate';
import {
  COMPLETED_IMAGE,
  DIFFICULTY_OPTIONS,
  END_CONFIRM_CONTENT,
  STUDY_CONTENT,
} from '@/constants/study';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useDecks } from '@/hooks/useDecks';
import { useReviewSession } from '@/hooks/useReviewSession';
import { useStudySession } from '@/hooks/useStudySession';
import { ApiCard, toDeckCard } from '@/utils/apiTypes';

/** Fila da revisão vazia (deck inexistente) */
const NO_CARDS: never[] = [];

export default function StudyScreen() {
  const router = useRouter();
  const { deckId } = useLocalSearchParams<{ deckId: string }>();
  const { decks, saveCardDifficulty } = useDecks();
  const deck = decks.find((item) => item.id === deckId);
  // Fila inicial montada pelo back, com as repetições das dificuldades salvas (RN-171). Marcar uma
  // dificuldade durante a revisão já muda a fila (useStudySession). Cada card respondido leva o
  // deck ao topo dos acessos recentes (RN-117).
  const review = useApiQuery<{ queue: ApiCard[] }>(deck ? `/decks/${deck.id}/review` : null);
  const queue = useMemo(() => review.data?.queue.map(toDeckCard) ?? null, [review.data]);
  const [confirmVisible, setConfirmVisible] = useState(false);
  // Sessão no back: horas de estudo e a moeda da revisão concluída (RN-096)
  const [completed, setCompleted] = useState(false);
  const reviewSession = useReviewSession(deck ? { deckId: deck.id } : null, completed);
  const session = useStudySession(queue ?? NO_CARDS, {
    onSaveDifficulty: (card, difficulty) =>
      saveCardDifficulty(card, difficulty, reviewSession.sessionId),
  });
  // A revisão chegou ao fim ("Revisão Concluída!"): conclui a sessão
  if (queue && queue.length > 0 && session.finished && !completed) {
    setCompleted(true);
  }

  const handleEnd = () => {
    // Volta para os cards do deck (que ficam por baixo na pilha); aberta sem histórico na pilha
    // de Meus Decks (ex.: link direto), vai para eles
    if (router.canDismiss()) {
      router.back();
    } else {
      router.replace({ pathname: '/(tabs)/decks/[deckId]', params: { deckId } });
    }
  };

  // Fila ainda carregando: nada na tela, para não mostrar o fim da revisão por engano
  if (deck && !queue) {
    return null;
  }

  return (
    <>
      <StudySessionTemplate
        title={deck?.title ?? ''}
        content={STUDY_CONTENT}
        difficultyOptions={DIFFICULTY_OPTIONS}
        notFound={!deck}
        session={session}
        completedImage={COMPLETED_IMAGE}
        // Com um card na tela (revisão em andamento) pede confirmação; no fim ("Voltar para o
        // Início") ou com o deck inexistente, sai direto
        onEnd={session.card ? () => setConfirmVisible(true) : handleEnd}
      />
      <ConfirmModal
        visible={confirmVisible}
        title={END_CONFIRM_CONTENT.title}
        highlight={deck?.title ?? ''}
        confirmLabel={END_CONFIRM_CONTENT.confirmLabel}
        cancelLabel={END_CONFIRM_CONTENT.cancelLabel}
        // Fecha antes de navegar, para o modal não aparecer durante a troca de tela
        onConfirm={() => {
          setConfirmVisible(false);
          session.saveMark();
          reviewSession.end();
          handleEnd();
        }}
        // Só fecha: o card, o lado e a dificuldade continuam como estavam
        onCancel={() => setConfirmVisible(false)}
      />
    </>
  );
}
