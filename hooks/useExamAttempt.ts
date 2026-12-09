import { useCallback, useEffect, useRef, useState } from 'react';

import { DISCIPLINE_STUDY_EXAM_ID, ExamAnswers, Question } from '@/constants/exams';
import { useErrorNotice } from '@/hooks/useErrorNotice';
import { useExams } from '@/hooks/useExams';
import { useUser } from '@/hooks/useUser';
import { ApiError, apiRequest } from '@/utils/api';
import { ApiAttempt, toAttemptQuestion } from '@/utils/apiTypes';

type Attempt = { id: string; questions: Question[] };

/** Resultado da entrega, calculado pelo back com as respostas que ele salvou (RN-152, RN-190) */
export type ExamResult = {
  total: number;
  answered: number;
  correctCount: number;
  /** Respondidas e erradas */
  wrongCount: number;
  /** Sem resposta: não contam como erro nem como acerto */
  blankCount: number;
  coinsEarned: number;
};

type SubmitResponse = ExamResult & { coins: number };

/** A realização já foi encerrada (ex.: outra prova começou em outra tela): a entrega não é salva */
const CLOSED_ERROR = new ApiError(409, 'ATTEMPT_CLOSED', 'Essa Prova Já Foi Encerrada.');

/**
 * Realização de uma prova no back. Numa prova do usuário ou de vestibular, cria a realização ao
 * abrir (POST /exams/:id/attempts), com as questões sem o gabarito (RN-151); no estudo por
 * disciplina, usa a que já foi criada no sorteio. Entregar corrige no back e devolve as moedas
 * (1 por acerto, RN-152). Sair sem entregar, por qualquer caminho, abandona a realização: as
 * respostas são descartadas e só o tempo fica (RN-153, RN-159).
 *
 * Cada realização criada é conferida pelo id: a resposta de uma criação que chegou depois de a tela
 * fechar (ou de o efeito rodar de novo, como no StrictMode) só abandona aquela realização, sem
 * mexer na que está na tela. Antes, ela trocava a realização atual e marcava tudo como encerrado,
 * e a entrega falhava sem aviso (a prova não era salva).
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
        if (!active) {
          // A tela fechou (ou o efeito rodou de novo) antes de a prova começar: só esta sai
          sendAbandon(created.attemptId);
          return;
        }
        attemptRef.current = created.attemptId;
        closedRef.current = false;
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

  // Saindo da tela sem entregar: abandona. O abandono espera um instante e é cancelado se o
  // efeito montar de novo logo em seguida (StrictMode), para não encerrar a prova que continua
  // na tela (no estudo por disciplina, a realização já existe ao abrir).
  const abandonTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (abandonTimerRef.current) {
      clearTimeout(abandonTimerRef.current);
      abandonTimerRef.current = null;
    }
    return () => {
      abandonTimerRef.current = setTimeout(() => {
        abandonTimerRef.current = null;
        if (attemptRef.current && !closedRef.current) {
          closedRef.current = true;
          sendAbandon(attemptRef.current);
        }
      }, 0);
    };
  }, [sendAbandon]);

  /**
   * Entrega as respostas. Devolve o resultado salvo no back, ou null se não deu certo (o aviso
   * aparece e a prova continua).
   */
  const submit = useCallback(
    async (answers: ExamAnswers): Promise<ExamResult | null> => {
      const id = attemptRef.current;
      if (!id) return null;
      if (closedRef.current) {
        showError(CLOSED_ERROR);
        return null;
      }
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
        const { total, answered, correctCount, wrongCount, blankCount, coinsEarned } = result;
        return { total, answered, correctCount, wrongCount, blankCount, coinsEarned };
      } catch (err) {
        showError(err);
        return null;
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
