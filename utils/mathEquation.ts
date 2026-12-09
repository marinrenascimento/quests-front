import { MATH_GAME_CONFIG, type MathExercise } from '@/constants/games';
import { freshQueue } from '@/utils/gameQueue';
import { shuffle } from '@/utils/shuffle';

/** Uma equação do Elfo Matemático: o texto mostrado, a resposta e as opções de resposta */
export type MathEquation = {
  /** Ex.: "7 + 5 = ?" ou "3x + 4 = 19" */
  text: string;
  answer: number;
  /** A resposta certa e as erradas, em ordem aleatória e sem repetir */
  options: number[];
};

/** Maior distância entre uma resposta errada e a certa (erradas próximas não dão a resposta) */
const MAX_WRONG_DISTANCE = 4;

/** A resposta certa e as erradas, próximas dela e sem números negativos, em ordem aleatória */
function buildOptions(answer: number): number[] {
  const distances = Array.from({ length: MAX_WRONG_DISTANCE }, (_, index) => index + 1);
  const wrong = shuffle(distances.flatMap((distance) => [answer - distance, answer + distance]))
    .filter((value) => value >= 0)
    .slice(0, MATH_GAME_CONFIG.optionsCount - 1);
  return shuffle([answer, ...wrong]);
}

/**
 * Os exercícios do nível (vindos do back) em ordem aleatória, já com as opções de resposta. Os que
 * já apareceram na partida atual (`usedInMatch`, pelo texto) ficam no fim, para não se repetirem
 * nela.
 */
export function buildEquations(
  exercises: readonly MathExercise[],
  usedInMatch: readonly string[] = [],
): MathEquation[] {
  return freshQueue(exercises, (exercise) => exercise.text, usedInMatch).map(
    ({ text, answer }) => ({ text, answer, options: buildOptions(answer) }),
  );
}
