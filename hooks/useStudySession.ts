import { useMemo, useState } from 'react';

import type { DeckCard } from '@/constants/decks';
import type { Difficulty } from '@/constants/study';
import { applyDifficulty } from '@/utils/reviewQueue';

type Options = {
  /** Guarda no card a dificuldade que ficou marcada nele */
  onSaveDifficulty: (card: DeckCard, difficulty: Difficulty) => void;
};

/**
 * Estado e regras da revisão: fila da sessão, card atual, lado visível e dificuldade marcada.
 * Começa no primeiro card, de frente e sem dificuldade. Avançar mostra sempre a frente do próximo
 * card e limpa a dificuldade; depois do último, a revisão termina.
 *
 * A fila começa com `cards` (já com as repetições das dificuldades salvas) e muda durante a sessão
 * (RN-171): marcar uma dificuldade num card já põe ou tira as repetições dele na mesma hora, até o
 * total da tabela (Difícil 3, Impossível 4, as outras 1). Desmarcar volta a fila como estava. O que
 * fica marcado ao sair do card é guardado nele (saveMark).
 */
export function useStudySession(cards: DeckCard[], { onSaveDifficulty }: Options) {
  // Fila sem a marcação do card atual (a marcação só passa a valer de vez ao avançar)
  const [baseQueue, setBaseQueue] = useState(cards);
  const [source, setSource] = useState(cards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);

  // Outra fila recebida (ex.: chegou do back depois de abrir a tela): a sessão recomeça com ela
  if (cards !== source) {
    setSource(cards);
    setBaseQueue(cards);
    setIndex(0);
    setFlipped(false);
    setDifficulty(null);
  }

  const queue = useMemo(
    () => (difficulty ? applyDifficulty(baseQueue, index, difficulty) : baseQueue),
    [baseQueue, index, difficulty],
  );
  const finished = index >= queue.length;
  const card = finished ? null : queue[index];

  const saveMark = () => {
    if (card && difficulty) {
      onSaveDifficulty(card, difficulty);
    }
  };

  return {
    /** Card atual (null quando a revisão terminou) */
    card,
    /** Posição do card atual na fila; ao terminar, é a quantidade de cards revisados */
    index,
    /** Tamanho da fila da sessão, já com as repetições acrescentadas ou tiradas */
    total: queue.length,
    /** true: mostrando o verso */
    flipped,
    difficulty,
    finished,
    // TODO: animação de virar o card.
    flip: () => setFlipped((current) => !current),
    /** Marca a dificuldade (só uma por vez); tocar na já marcada desmarca */
    selectDifficulty: (value: Difficulty) =>
      setDifficulty((current) => (current === value ? null : value)),
    /** Guarda a dificuldade marcada no card atual; chamado também ao sair da revisão no meio */
    saveMark,
    // TODO: salvar o progresso da revisão (back).
    next: () => {
      saveMark();
      // A fila com a marcação deste card vira a base dos próximos
      setBaseQueue(queue);
      setIndex((current) => Math.min(current + 1, queue.length));
      setFlipped(false);
      setDifficulty(null);
    },
  };
}

export type StudySession = ReturnType<typeof useStudySession>;
