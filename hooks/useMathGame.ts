import { useCallback, useEffect, useReducer, useRef } from 'react';

import {
  GAME_MATCH_CONFIG,
  MATH_GAME_CONFIG,
  type GameDifficulty,
  type MathExercise,
} from '@/constants/games';
import { useGameMatches } from '@/hooks/useGameMatches';
import { buildEquations, type MathEquation } from '@/utils/mathEquation';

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
  /** Próximas equações da lista embaralhada do nível */
  queue: MathEquation[];
  /** Equações que já apareceram na partida atual: não se repetem nela */
  matchTexts: string[];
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
  /** `freshQueue` só é usada se a lista atual tiver acabado */
  | { type: 'monsterGone'; freshQueue: MathEquation[] }
  | { type: 'restart'; freshQueue: MathEquation[] }
  /** Lista de exercícios nova (chegou do back): começa do zero */
  | { type: 'reset'; freshQueue: MathEquation[] };

/** Equação vazia, enquanto os exercícios do nível ainda não chegaram do back */
const EMPTY_EQUATION: MathEquation = { text: '', answer: 0, options: [] };

/** Partida nova: todas as vidas, sem monstros derrotados, com a 1ª equação da lista */
export function initialMathGameState(equations: MathEquation[]): MathGameState {
  const [equation = EMPTY_EQUATION, ...queue] = equations;
  return {
    lives: MATH_GAME_CONFIG.lives,
    score: 0,
    monsterId: 0,
    equation,
    queue,
    matchTexts: equation.text ? [equation.text] : [],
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
        const score = state.score + 1;
        // Último monstro da partida: o próximo já abre outra, que pode repetir as equações desta
        const matchTexts = score % GAME_MATCH_CONFIG.itemsPerMatch === 0 ? [] : state.matchTexts;
        return { ...state, score, matchTexts, phase: 'defeated', shotId };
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
    case 'monsterGone': {
      if (state.phase !== 'defeated' && state.phase !== 'leaving') {
        return state;
      }
      if (state.lives === 0) {
        return { ...state, phase: 'over' };
      }
      const [equation, ...queue] = state.queue.length > 0 ? state.queue : action.freshQueue;
      return {
        ...state,
        monsterId: state.monsterId + 1,
        equation,
        queue,
        matchTexts: [...state.matchTexts, equation.text],
        wrongOptions: [],
        phase: 'walking',
      };
    }
    case 'restart':
      // Recomeça a partida do início (RN-370). Os contadores da tela continuam subindo: se
      // voltassem a 0, a tela veria uma mudança e atiraria uma flecha ou faria o elfo pular
      return {
        ...initialMathGameState(action.freshQueue),
        monsterId: state.monsterId + 1,
        shotId: state.shotId,
        hurtId: state.hurtId,
      };
    case 'reset':
      return initialMathGameState(action.freshQueue);
  }
}

/**
 * Estado e regras do jogo Elfo Matemático. A caminhada do monstro fica na tela (useMonsterWalk), que
 * avisa aqui quando ele alcançou o elfo e quando terminou de sumir. Os exercícios do nível vêm do
 * back (RN-289), em ordem aleatória, sem repetir dentro de uma partida. O jogo começa na partida em
 * que o jogador parou (`startMatch`, RN-370). Só os pontos e a partida alcançada ficam com o
 * usuário (RN-313); o resto existe enquanto a tela está aberta (RN-286).
 */
export function useMathGame(
  exercises: MathExercise[],
  difficulty: GameDifficulty,
  startMatch: number,
) {
  const [state, dispatch] = useReducer(mathGameReducer, exercises, (list) =>
    initialMathGameState(buildEquations(list)),
  );
  const { matchTexts, equation } = state;
  const matches = useGameMatches(state.score, undefined, {
    gameId: 'elfo-matematico',
    difficulty,
    startMatch,
  });

  // A lista chegou (ou mudou): começa a partida com ela
  const builtFor = useRef(exercises);
  useEffect(() => {
    if (builtFor.current === exercises) return;
    builtFor.current = exercises;
    dispatch({ type: 'reset', freshQueue: buildEquations(exercises) });
  }, [exercises]);

  const selectAnswer = useCallback((value: number) => dispatch({ type: 'answer', value }), []);
  const monsterReached = useCallback(() => dispatch({ type: 'monsterReached' }), []);
  const monsterGone = useCallback(
    () => dispatch({ type: 'monsterGone', freshQueue: buildEquations(exercises, matchTexts) }),
    [exercises, matchTexts],
  );
  // A equação da tentativa que acabou não abre a próxima
  const restart = useCallback(
    () => dispatch({ type: 'restart', freshQueue: buildEquations(exercises, [equation.text]) }),
    [exercises, equation.text],
  );

  return {
    ...state,
    ...matches,
    /** Os exercícios chegaram e a primeira equação está pronta */
    ready: equation.text !== '',
    /** Algo seria perdido ao sair: monstro derrotado ou vida perdida (RN-285) */
    hasProgress: state.score > 0 || state.lives < MATH_GAME_CONFIG.lives,
    selectAnswer,
    monsterReached,
    monsterGone,
    restart,
  };
}
