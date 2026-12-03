import { useEffect, useRef } from 'react';

import { GAME_MATCH_CONFIG, GameDifficulty, GameId } from '@/constants/games';
import { useErrorNotice } from '@/hooks/useErrorNotice';
import { useUser } from '@/hooks/useUser';
import { apiRequest } from '@/utils/api';

/** O jogo e o nível da partida, registrados no back junto com cada partida completa */
export type GameMatchInfo = { gameId: GameId; difficulty: GameDifficulty };

/**
 * Partidas de um jogo, a partir dos acertos (`score`): a cada `itemsPerMatch` acertos, uma partida
 * completa, registrada no back (POST /game-matches), que soma 1 ponto às moedas do usuário
 * (RN-313) e devolve o total. Os pontos ganhos não voltam atrás: recomeçar o jogo zera só a
 * contagem de partidas.
 */
export function useGameMatches(
  score: number,
  itemsPerMatch: number = GAME_MATCH_CONFIG.itemsPerMatch,
  { gameId, difficulty }: GameMatchInfo,
) {
  const { token, setCoins } = useUser();
  const { showError } = useErrorNotice();
  const { pointsPerMatch } = GAME_MATCH_CONFIG;
  const completedMatches = Math.floor(score / itemsPerMatch);
  // Ref (e não estado): só evita registrar de novo uma partida já contada
  const awardedMatches = useRef(0);

  useEffect(() => {
    const newMatches = completedMatches - awardedMatches.current;
    awardedMatches.current = completedMatches;
    for (let index = 0; index < newMatches; index += 1) {
      apiRequest<{ coins: number }>('/game-matches', {
        method: 'POST',
        body: { gameId, difficulty },
        token,
      })
        .then((result) => setCoins(result.coins))
        .catch(showError);
    }
  }, [completedMatches, gameId, difficulty, token, setCoins, showError]);

  return {
    /** Partida em andamento, começando em 1 */
    match: completedMatches + 1,
    /** Acertos na partida em andamento */
    matchProgress: score % itemsPerMatch,
    /** Pontos ganhos desde o começo do jogo */
    pointsEarned: completedMatches * pointsPerMatch,
  };
}
