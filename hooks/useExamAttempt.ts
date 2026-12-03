import { useCallback, useEffect, useRef, useState } from 'react';

import { DISCIPLINE_STUDY_EXAM_ID, ExamAnswers, Question } from '@/constants/exams';
import { useErrorNotice } from '@/hooks/useErrorNotice';
import { useExams } from '@/hooks/useExams';
import { useUser } from '@/hooks/useUser';
import { apiRequest } from '@/utils/api';
import { ApiAttempt, toAttemptQuestion } from '@/utils/apiTypes';

type Attempt = { id: string; questions: Question[] };

type SubmitResponse = { correctCount: number; coinsEarned: number; coins: number };

/**
 * Realização de uma prova no back. Numa prova do usuário ou de vestibular, cria a realização ao
 * abrir (POST /exams/:id/attempts), com as questões sem o gabarito (RN-151); no estudo por
 * disciplina, usa a que já foi criada no sorteio. Entregar corrige no back e devolve as moedas
 * (1 por acerto, RN-152). Sair sem entregar, por qualquer caminho, abandona a realização: as
 * respostas são descartadas e só o tempo fica (RN-153, RN-159).
 */
export function useExamAttempt(examId: string, examExists: boolean) {
  const { token, setCoins } = useUser();
  const { showError } = useErrorNotice();
  const { disciplineStudy } = useExams();
  const isDisciplineStudy = examId === DISCIPLINE_STUDY_EXAM_ID;
  const [attempt, setAttempt] = useState<Attempt | null>(() =>
    isDisciplineStudy && disciplineStudy
      ? { id: disciplineStudy.attemptId, questions: disciplineStudy.questions }
      : null,
  );
  const attemptRef = useRef<string | null>(attempt?.id ?? null);
  const closedRef = useRef(false);

  const sendAbandon = useCallback(
    (id: string) => {
      apiRequest(`/attempts/${id}/abandon`, { method: 'POST', token }).catch(() => {
        // Já encerrada (ex.: outra prova começou depois): não há o que avisar
      });
    },
    [token],
  );

  useEffect(() => {
    if (isDisciplineStudy || !examExists || !token) return;
    let active = true;
    apiRequest<ApiAttempt>(`/exams/${examId}/attempts`, { method: 'POST', token })
      .then((created) => {
        attemptRef.current = created.attemptId;
        if (!active) {
          // A tela fechou antes de a prova começar
          closedRef.current = true;
          sendAbandon(created.attemptId);
          return;
        }
        setAttempt({
          id: created.attemptId,
          questions: created.questions.map((question) => toAttemptQuestion(examId, question)),
        });
      })
      .catch(showError);
    return () => {
      active = false;
    };
  }, [examId, examExists, isDisciplineStudy, token, sendAbandon, showError]);

  // Saindo da tela sem entregar: abandona
  useEffect(
    () => () => {
      if (attemptRef.current && !closedRef.current) {
        closedRef.current = true;
        sendAbandon(attemptRef.current);
      }
    },
    [sendAbandon],
  );

  /** Entrega as respostas. Devolve se deu certo (com erro, o aviso aparece e a prova continua). */
  const submit = useCallback(
    async (answers: ExamAnswers) => {
      const id = attemptRef.current;
      if (!id || closedRef.current) return false;
      try {
        const result = await apiRequest<SubmitResponse>(`/attempts/${id}/submit`, {
          method: 'POST',
          body: {
            answers: Object.entries(answers).map(([questionId, alternativeId]) => ({
              questionId,
              alternativeId,
            })),
          },
          token,
        });
        closedRef.current = true;
        setCoins(result.coins);
        return true;
      } catch (err) {
        showError(err);
        return false;
      }
    },
    [token, setCoins, showError],
  );

  return {
    /** Questões da realização (null enquanto ela é criada no back) */
    questions: attempt?.questions ?? null,
    submit,
  };
}
