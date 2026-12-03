import { useCallback, useReducer } from 'react';

import { MATH_GAME_CONFIG, type GameDifficulty } from '@/constants/games';
import { useGameMatches } from '@/hooks/useGameMatches';
import { generateEquation, type MathEquation } from '@/utils/mathEquation';

/**
 * Em que momento o monstro atual está:
 * - 'walking': caminhando na direção do elfo; as respostas valem.
 * - 'defeated': foi atingido pela flecha da resposta certa; para, dá um pulo e some.
 * - 'leaving': alcançou o elfo, ou a última vida acabou numa resposta errada; só some.
 * - 'over': acabaram as vidas e a partida terminou; não há monstro.
 *
 * Em 'defeated' e 'leaving', as respostas e a chegada ao elfo são ignoradas.
 */
export type MathGamePhase = 'walking' | 'defeated' | 'leaving' | 'over';

export type MathGameState = {
  lives: number;
  /** Monstros derrotados nesta partida */
  score: number;
  /** Muda a cada monstro novo: é o que faz a tela recomeçar a caminhada */
  monsterId: number;
  equation: MathEquation;
  /** Respostas erradas já tocadas neste monstro (ficam vermelhas e desabilitadas) */
  wrongOptions: number[];
  phase: MathGamePhase;
  /** Muda a cada resposta aceita, certa ou errada: é o que faz a tela atirar uma flecha */
  shotId: number;
  /** Muda a cada vida perdida: é o que faz o elfo dar um pulo */
  hurtId: number;
};

type Action =
  | { type: 'answer'; value: number }
  | { type: 'monsterReached' }
  | { type: 'monsterGone'; nextEquation: MathEquation }
  | { type: 'restart'; nextEquation: MathEquation };

/** Partida nova: todas as vidas, sem monstros derrotados */
export function initialMathGameState(equation: MathEquation): MathGameState {
  return {
    lives: MATH_GAME_CONFIG.lives,
    score: 0,
    monsterId: 0,
    equation,
    wrongOptions: [],
    phase: 'walking',
    shotId: 0,
    hurtId: 0,
  };
}

/**
 * Regras da partida (RN-280 a RN-284), sem nada de tela. Cada ação só vale na fase certa: isso
 * resolve o caso de uma resposta certa chegar no mesmo instante em que o monstro alcança o elfo
 * (vale a que chegar primeiro, e a outra é ignorada).
 */
export function mathGameReducer(state: MathGameState, action: Action): MathGameState {
  switch (action.type) {
    case 'answer': {
      if (state.phase !== 'walking' || state.wrongOptions.includes(action.value)) {
        return state;
      }
      const shotId = state.shotId + 1;
      if (action.value === state.equation.answer) {
        return { ...state, score: state.score + 1, phase: 'defeated', shotId };
      }
      // Resposta errada tira 1 vida e o monstro continua andando; sem vidas, ele some (RN-281)
      const lives = state.lives - 1;
      return {
        ...state,
        lives,
        wrongOptions: [...state.wrongOptions, action.value],
        phase: lives === 0 ? 'leaving' : 'walking',
        shotId,
        hurtId: state.hurtId + 1,
      };
    }
    case 'monsterReached':
      return state.phase === 'walking'
        ? { ...state, lives: state.lives - 1, phase: 'leaving', hurtId: state.hurtId + 1 }
        : state;
    case 'monsterGone':
      if (state.phase !== 'defeated' && state.phase !== 'leaving') {
        return state;
      }
      return state.lives === 0
        ? { ...state, phase: 'over' }
        : {
            ...state,
            monsterId: state.monsterId + 1,
            equation: action.nextEquation,
            wrongOptions: [],
            phase: 'walking',
          };
    case 'restart':
      // Os contadores da tela continuam subindo: se voltassem a 0, a tela veria uma mudança e
      // atiraria uma flecha ou faria o elfo pular
      return {
        ...initialMathGameState(action.nextEquation),
        monsterId: state.monsterId + 1,
        shotId: state.shotId,
        hurtId: state.hurtId,
      };
  }
}

/**
 * Estado e regras do jogo Elfo Matemático. A caminhada do monstro fica na tela (useMonsterWalk), que
 * avisa aqui quando ele alcançou o elfo e quando terminou de sumir. Só os pontos das partidas
 * completas ficam com o usuário (RN-313); o resto existe enquanto a tela está aberta (RN-286).
 */
export function useMathGame(difficulty: GameDifficulty) {
  const [state, dispatch] = useReducer(mathGameReducer, difficulty, (level) =>
    initialMathGameState(generateEquation(level)),
  );
  const currentText = state.equation.text;
  const matches = useGameMatches(state.score, undefined, { gameId: 'elfo-matematico', difficulty });

  const selectAnswer = useCallback((value: number) => dispatch({ type: 'answer', value }), []);
  const monsterReached = useCallback(() => dispatch({ type: 'monsterReached' }), []);
  const monsterGone = useCallback(
    () =>
      dispatch({ type: 'monsterGone', nextEquation: generateEquation(difficulty, currentText) }),
    [difficulty, currentText],
  );
  const restart = useCallback(
    () => dispatch({ type: 'restart', nextEquation: generateEquation(difficulty, currentText) }),
    [difficulty, currentText],
  );

  return {
    ...state,
    ...matches,
    /** Algo seria perdido ao sair: monstro derrotado ou vida perdida (RN-285) */
    hasProgress: state.score > 0 || state.lives < MATH_GAME_CONFIG.lives,
    selectAnswer,
    monsterReached,
    monsterGone,
    restart,
  };
}
