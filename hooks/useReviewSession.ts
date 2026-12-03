import { useCallback, useEffect, useRef, useState } from 'react';

import { useErrorNotice } from '@/hooks/useErrorNotice';
import { useUser } from '@/hooks/useUser';
import { apiRequest } from '@/utils/api';

/** O que está sendo revisado: um deck ou uma disciplina (com ou sem conteúdo) */
export type ReviewTarget = { deckId: string } | { subjectId: string; topicId?: string };

type FinishResponse = { coinsEarned: number; coins: number };

/**
 * Sessão de revisão no back (POST /review-sessions), que conta as horas de estudo dos Relatórios.
 * Começa ao abrir a tela com o alvo definido e termina uma vez só: concluída quando `completed`
 * vira true (a revisão chegou ao fim e dá a moeda, RN-096) ou não concluída ao sair antes
 * (encerrar, voltar ou trocar de aba). O total de moedas volta do back e atualiza o usuário.
 */
export function useReviewSession(target: ReviewTarget | null, completed: boolean) {
  const { token, setCoins } = useUser();
  const { showError } = useErrorNotice();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const sessionRef = useRef<string | null>(null);
  const endedRef = useRef(false);
  // Pediu para encerrar antes de a sessão existir: encerra assim que ela chegar
  const pendingEnd = useRef<boolean | null>(null);
  const targetKey = target ? JSON.stringify(target) : null;

  const sendFinish = useCallback(
    (id: string, done: boolean) => {
      apiRequest<FinishResponse>(`/review-sessions/${id}/finish`, {
        method: 'POST',
        body: { completed: done },
        token,
      })
        .then((result) => setCoins(result.coins))
        .catch(showError);
    },
    [token, setCoins, showError],
  );

  /** Encerra a sessão (só a primeira chamada vale) */
  const finish = useCallback(
    (done: boolean) => {
      if (endedRef.current) return;
      const id = sessionRef.current;
      if (!id) {
        pendingEnd.current = done;
        return;
      }
      endedRef.current = true;
      sendFinish(id, done);
    },
    [sendFinish],
  );

  useEffect(() => {
    if (!targetKey || !token) return;
    let active = true;
    apiRequest<{ id: string }>('/review-sessions', {
      method: 'POST',
      body: JSON.parse(targetKey),
      token,
    })
      .then((session) => {
        sessionRef.current = session.id;
        if (!active) {
          // A tela fechou antes de a sessão começar: encerra sem concluir
          endedRef.current = true;
          sendFinish(session.id, false);
          return;
        }
        setSessionId(session.id);
        if (pendingEnd.current !== null) finish(pendingEnd.current);
      })
      .catch(showError);
    return () => {
      active = false;
      // Saiu da tela no meio: a sessão termina sem concluir (sem moeda)
      if (sessionRef.current && !endedRef.current) {
        endedRef.current = true;
        sendFinish(sessionRef.current, false);
      }
    };
  }, [targetKey, token, sendFinish, finish, showError]);

  useEffect(() => {
    if (completed) finish(true);
  }, [completed, finish]);

  return {
    /** Id da sessão no back (null até ela começar), para guardar o histórico das marcações */
    sessionId,
    /** Encerra sem concluir (ex.: "Encerrar Revisão" no meio) */
    end: () => finish(false),
  };
}
