import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';

import { ConfirmModal } from '@/components/organisms/ConfirmModal';
import { StudySessionTemplate } from '@/components/templates/StudySessionTemplate';
import {
  COMPLETED_IMAGE,
  DIFFICULTY_OPTIONS,
  DISCIPLINE_STUDY_SESSION_CONTENT,
  END_CONFIRM_CONTENT,
} from '@/constants/study';
import { useDecks } from '@/hooks/useDecks';
import { useReviewSession } from '@/hooks/useReviewSession';
import { useStudySession } from '@/hooks/useStudySession';
import { buildReviewQueue } from '@/utils/reviewQueue';

/** Fila vazia estável (sem estudo configurado) */
const NO_CARDS: never[] = [];

/**
 * Revisão do estudo por disciplina: a mesma revisão de um deck (template, hook e modal), com o
 * deck temporário montado em Configurar Deck por Disciplina (nome "Disciplina - Conteúdo" e os
 * cards sorteados). Encerrar e "Voltar para o Início" voltam para a configuração.
 */
export default function DisciplineStudyScreen() {
  const router = useRouter();
  const { disciplineStudy, saveCardDifficulty } = useDecks();
  // Sessão no back com a disciplina e o conteúdo: horas de estudo e a moeda do estudo concluído
  const [completed, setCompleted] = useState(false);
  const reviewSession = useReviewSession(
    disciplineStudy
      ? { subjectId: disciplineStudy.disciplineId, topicId: disciplineStudy.contentId }
      : null,
    completed,
  );
  // Mesma regra da revisão de um deck (RN-171): os cards sorteados entram com as repetições da
  // dificuldade salva, e marcar uma dificuldade durante o estudo já muda a fila
  const queue = useMemo(
    () => (disciplineStudy ? buildReviewQueue(disciplineStudy.cards) : NO_CARDS),
    [disciplineStudy],
  );
  const session = useStudySession(queue, {
    onSaveDifficulty: (card, difficulty) =>
      saveCardDifficulty(card, difficulty, reviewSession.sessionId),
  });
  const [confirmVisible, setConfirmVisible] = useState(false);
  // O estudo chegou ao fim: conclui a sessão
  if (disciplineStudy && disciplineStudy.cards.length > 0 && session.finished && !completed) {
    setCompleted(true);
  }

  const handleEnd = () => {
    // Volta para a configuração (que fica por baixo na pilha, com as escolhas); aberta sem
    // histórico (ex.: link direto), vai para ela
    if (router.canDismiss()) {
      router.back();
    } else {
      router.replace('/(tabs)/decks/disciplina');
    }
  };

  return (
    <>
      <StudySessionTemplate
        title={disciplineStudy?.title ?? ''}
        content={DISCIPLINE_STUDY_SESSION_CONTENT}
        difficultyOptions={DIFFICULTY_OPTIONS}
        // Sem estudo configurado: "Nenhum Estudo Configurado" e só o botão de encerrar
        notFound={!disciplineStudy}
        session={session}
        completedImage={COMPLETED_IMAGE}
        // Com um card na tela (revisão em andamento) pede confirmação; no fim ("Voltar para o
        // Início") ou sem estudo configurado, sai direto
        onEnd={session.card ? () => setConfirmVisible(true) : handleEnd}
      />
      <ConfirmModal
        visible={confirmVisible}
        title={END_CONFIRM_CONTENT.title}
        highlight={disciplineStudy?.title ?? ''}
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
