import { shuffle } from '@/utils/shuffle';

/**
 * Lista nova para a fila de um jogo: todos os itens do nível em ordem aleatória, com os que já
 * apareceram na partida atual (`usedInMatch`, pela chave de cada item) no fim. Assim, quando a fila
 * acaba no meio de uma partida, a lista nova não repete nenhum item dela: cada nível tem bem mais
 * itens do que uma partida usa. Ex.: freshQueue(['a', 'b', 'c'], (x) => x, ['a']) -> ['c', 'b', 'a'].
 */
export function freshQueue<T>(
  bank: readonly T[],
  keyOf: (item: T) => string,
  usedInMatch: readonly string[] = [],
): T[] {
  const used = new Set(usedInMatch);
  return [
    ...shuffle(bank.filter((item) => !used.has(keyOf(item)))),
    ...shuffle(bank.filter((item) => used.has(keyOf(item)))),
  ];
}
