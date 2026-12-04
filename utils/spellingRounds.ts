import type { SpellingWord } from '@/constants/games';
import { freshQueue } from '@/utils/gameQueue';
import { shuffle } from '@/utils/shuffle';

/** Uma rodada do Goblin Ortográfico: a palavra e as 3 opções, já em ordem aleatória */
export type SpellingRound = {
  correct: string;
  shown: string;
  options: string[];
  meaning: string;
};

/**
 * Todas as palavras em ordem aleatória, cada uma uma vez, com as opções embaralhadas. Quando a lista
 * acaba, a partida pede outra. As palavras de `usedInMatch` (as que já apareceram na partida atual)
 * ficam no fim da lista nova, para a mesma palavra não aparecer duas vezes na mesma partida.
 */
export function buildRounds(
  words: readonly SpellingWord[],
  usedInMatch: readonly string[] = [],
): SpellingRound[] {
  return freshQueue(words, (word) => word.correct, usedInMatch).map(
    ({ correct, shown, wrong, meaning }) => ({
      correct,
      shown,
      meaning,
      options: shuffle([correct, ...wrong]),
    }),
  );
}
