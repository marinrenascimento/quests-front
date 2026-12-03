import { useCallback, useEffect, useReducer, useRef } from 'react';

import { type GameDifficulty, SPELLING_GAME_CONFIG, type SpellingWord } from '@/constants/games';
import { useGameMatches } from '@/hooks/useGameMatches';
import { buildRounds, type SpellingRound } from '@/utils/spellingRounds';

/**
 * Em que momento a partida está:
 * - 'choosing': o jogador está escolhendo; as opções valem.
 * - 'correct': acertou; a opção fica verde por um instante, antes da próxima palavra.
 * - 'over': acabaram as vidas.
 */
export type SpellingGamePhase = 'choosing' | 'correct' | 'over';

export type SpellingGameState = {
  lives: number;
  /** Palavras corrigidas nesta partida */
  score: number;
  round: SpellingRound;
  /** Próximas rodadas da lista atual */
  queue: SpellingRound[];
  /** Opções erradas já tocadas nesta palavra (ficam vermelhas e sem toque) */
  wrongOptions: string[];
  phase: SpellingGamePhase;
};

type Action =
  | { type: 'answer'; value: string }
  /** `freshRounds` só é usada se a lista atual tiver acabado */
  | { type: 'next'; freshRounds: SpellingRound[] }
  | { type: 'restart'; freshRounds: SpellingRound[] };

/** Rodada vazia, enquanto as palavras do nível ainda não chegaram do back */
const EMPTY_ROUND: SpellingRound = { correct: '', shown: '', meaning: '', options: [] };

/** Partida nova: todas as vidas e contagem zerada */
export function initialSpellingState(rounds: SpellingRound[]): SpellingGameState {
  const [round = EMPTY_ROUND, ...queue] = rounds;
  return {
    lives: SPELLING_GAME_CONFIG.lives,
    score: 0,
    round,
    queue,
    wrongOptions: [],
    phase: 'choosing',
  };
}

/** Regras da partida (RN-293 e RN-294), sem nada de tela. Cada ação só vale na fase certa. */
export function spellingGameReducer(state: SpellingGameState, action: Action): SpellingGameState {
  switch (action.type) {
    case 'answer': {
      if (state.phase !== 'choosing' || state.wrongOptions.includes(action.value)) {
        return state;
      }
      if (action.value === state.round.correct) {
        return { ...state, score: state.score + 1, phase: 'correct' };
      }
      const lives = state.lives - 1;
      return {
        ...state,
        lives,
        wrongOptions: [...state.wrongOptions, action.value],
        // Errar não troca a palavra: com vidas, o jogador tenta de novo (RN-293)
        phase: lives === 0 ? 'over' : 'choosing',
      };
    }
    case 'next': {
      if (state.phase !== 'correct') {
        return state;
      }
      const [round, ...queue] = state.queue.length > 0 ? state.queue : action.freshRounds;
      return { ...state, round, queue, wrongOptions: [], phase: 'choosing' };
    }
    case 'restart':
      return initialSpellingState(action.freshRounds);
  }
}

/**
 * Estado e regras do jogo Goblin Ortográfico. Não há tempo correndo: o jogo só anda quando o jogador
 * toca. Só os pontos das partidas completas ficam com o usuário (RN-313); o resto existe enquanto a
 * tela está aberta (RN-296). As palavras vêm do back: enquanto a lista está vazia, a partida
 * espera, e começa de novo quando ela chega.
 */
export function useSpellingGame(words: SpellingWord[], difficulty: GameDifficulty) {
  const [state, dispatch] = useReducer(spellingGameReducer, words, (list) =>
    initialSpellingState(buildRounds(list)),
  );
  const currentWord = state.round.correct;
  const matches = useGameMatches(state.score, undefined, {
    gameId: 'goblin-ortografico',
    difficulty,
  });

  // A lista chegou (ou mudou): começa a partida com ela
  const builtFor = useRef(words);
  useEffect(() => {
    if (builtFor.current === words) return;
    builtFor.current = words;
    dispatch({ type: 'restart', freshRounds: buildRounds(words) });
  }, [words]);

  const selectOption = useCallback((value: string) => dispatch({ type: 'answer', value }), []);
  const restart = useCallback(
    () => dispatch({ type: 'restart', freshRounds: buildRounds(words, currentWord) }),
    [words, currentWord],
  );

  // Depois de acertar: a resposta fica verde por um instante e vem a próxima palavra
  useEffect(() => {
    if (state.phase !== 'correct') {
      return;
    }
    const timer = setTimeout(
      () => dispatch({ type: 'next', freshRounds: buildRounds(words, currentWord) }),
      SPELLING_GAME_CONFIG.correctPauseMs,
    );
    return () => clearTimeout(timer);
  }, [state.phase, words, currentWord]);

  return {
    ...state,
    ...matches,
    /** Algo seria perdido ao sair: palavra corrigida ou vida perdida (RN-295) */
    hasProgress: state.score > 0 || state.lives < SPELLING_GAME_CONFIG.lives,
    selectOption,
    restart,
  };
}
