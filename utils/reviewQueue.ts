import { REVIEW_APPEARANCES } from '@/constants/study';
import type { Difficulty } from '@/constants/study';

/** O que a fila precisa de um card: o id (as repetições são o mesmo card) e a dificuldade salva */
type QueueCard = { id: string; difficulty?: Difficulty };

/** Quantas vezes o card aparece na sessão com essa dificuldade. Sem ela, Fácil e Médio: 1 (RN-171). */
export function appearancesFor(difficulty?: Difficulty | null): number {
  return (difficulty && REVIEW_APPEARANCES[difficulty]) || 1;
}

/**
 * Posição onde a cópia entra sem ficar ao lado de outra igual: a primeira depois de `from` ou, se
 * não houver, a mais próxima antes. A posição 0 é sempre do primeiro card. Sem nenhuma: -1.
 */
function findGap<T extends QueueCard>(queue: T[], cardId: string, from: number) {
  const fits = (position: number) =>
    queue[position - 1].id !== cardId && queue[position]?.id !== cardId;
  for (let position = from + 1; position <= queue.length; position += 1) {
    if (fits(position)) return position;
  }
  for (let position = from; position >= 1; position -= 1) {
    if (fits(position)) return position;
  }
  return -1;
}

/**
 * Fila inicial da sessão pela dificuldade salva em cada card (RN-171), o mesmo algoritmo de
 * `src/services/reviewQueue.js` do back (que monta a fila da revisão de um deck). A ordem base é a
 * da lista, as repetições ficam espalhadas e o primeiro card abre a sessão. Sem lugar para
 * intercalar, a cópia vai para o fim. Ex.: A, B (Difícil), C -> A, B, C, B, B.
 */
export function buildReviewQueue<T extends QueueCard>(cards: T[]): T[] {
  if (cards.every((card) => appearancesFor(card.difficulty) === 1)) {
    return cards;
  }
  const queue = cards
    .flatMap((card, listIndex) => {
      const total = appearancesFor(card.difficulty);
      return Array.from({ length: total }, (_, copy) => ({
        card,
        position:
          listIndex === 0 && copy === 0 ? -1 : (copy + (listIndex + 0.5) / cards.length) / total,
      }));
    })
    .sort((a, b) => a.position - b.position)
    .map((item) => item.card);

  for (let index = 1; index < queue.length; index += 1) {
    if (queue[index].id === queue[index - 1].id) {
      const [copy] = queue.splice(index, 1);
      const gap = findGap(queue, copy.id, index);
      queue.splice(gap === -1 ? queue.length : gap, 0, copy);
      if (gap !== -1) index -= 1;
    }
  }
  return queue;
}

/**
 * Fila depois de marcar `difficulty` no card da posição `index`, na sessão em andamento (RN-171):
 * o card passa a ter, no total da sessão, as aparições da tabela, contando as que já passaram e a
 * atual. Faltam mais: as novas entram adiante, espalhadas entre os outros cards (nunca logo em
 * seguida, se houver outros cards; sem outros suficientes, no fim). Faltam menos: saem as últimas.
 * Nunca passa do total: marcar de novo a mesma dificuldade numa repetição não acrescenta nada.
 */
export function applyDifficulty<T extends QueueCard>(
  queue: T[],
  index: number,
  difficulty: Difficulty,
): T[] {
  const card = queue[index];
  if (!card) return queue;
  const seen = queue.slice(0, index + 1).filter((item) => item.id === card.id).length;
  const ahead = queue.slice(index + 1);
  const pending = ahead.filter((item) => item.id === card.id).length;
  const wanted = Math.max(appearancesFor(difficulty) - seen, 0);
  if (wanted === pending) return queue;

  const done = queue.slice(0, index + 1);
  if (wanted < pending) {
    // Tira as últimas repetições, sem mexer na ordem do resto
    let remove = pending - wanted;
    const kept: T[] = [];
    for (let position = ahead.length - 1; position >= 0; position -= 1) {
      if (remove > 0 && ahead[position].id === card.id) {
        remove -= 1;
      } else {
        kept.unshift(ahead[position]);
      }
    }
    return [...done, ...kept];
  }

  // Redistribui todas as repetições que faltam entre os outros cards que vêm depois
  const others = ahead.filter((item) => item.id !== card.id);
  const slots = Array.from({ length: wanted }, (_, copy) =>
    others.length >= wanted
      ? // Espalhadas: a k-ésima depois de k·N/R dos N outros cards (a última no fim)
        Math.floor(((copy + 1) * others.length) / wanted)
      : // Poucos cards: uma depois de cada um e o que sobrar no fim
        Math.min(copy + 1, others.length),
  );
  const rebuilt: T[] = [];
  let next = 0;
  others.forEach((item, position) => {
    rebuilt.push(item);
    while (next < slots.length && slots[next] === position + 1) {
      rebuilt.push(card);
      next += 1;
    }
  });
  while (next < slots.length) {
    rebuilt.push(card);
    next += 1;
  }
  return [...done, ...rebuilt];
}
