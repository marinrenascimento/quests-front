import { useEffect, useRef, useState } from 'react';

import { GAME_MATCH_CONFIG, GameDifficulty, GameId } from '@/constants/games';
import { useErrorNotice } from '@/hooks/useErrorNotice';
import { useUser } from '@/hooks/useUser';
import { apiRequest } from '@/utils/api';

/**
 * O jogo e o nível da partida, registrados no back junto com cada partida completa, e a partida em
 * que o jogador parou da última vez (RN-370), de onde o jogo começa
 */
export type GameMatchInfo = { gameId: GameId; difficulty: GameDifficulty; startMatch: number };

/**
 * Partidas de um jogo, a partir dos acertos (`score`): a cada `itemsPerMatch` acertos, uma partida
 * completa, registrada no back (POST /game-matches), que soma 1 ponto às moedas do usuário
 * (RN-313), devolve o total e leva o jogador à próxima partida também no back (RN-370). O jogo
 * começa na partida em que o jogador parou (`startMatch`). Recomeçar depois de perder zera os
 * acertos, mas não a partida: o jogador continua na que alcançou, do início dela. Os pontos ganhos
 * não voltam atrás.
 */
export function useGameMatches(
  score: number,
  itemsPerMatch: number = GAME_MATCH_CONFIG.itemsPerMatch,
  { gameId, difficulty, startMatch }: GameMatchInfo,
) {
  const { token, setCoins } = useUser();
  const { showError } = useErrorNotice();
  const { pointsPerMatch } = GAME_MATCH_CONFIG;
  const completedMatches = Math.floor(score / itemsPerMatch);
  // Ref (e não estado): só evita registrar de novo uma partida já contada
  const awardedMatches = useRef(0);
  // Partidas completas antes do último recomeço: quando os acertos voltam a 0, elas continuam
  // valendo para o número da partida (ajuste feito durante a renderização, sem efeito)
  const [earlierMatches, setEarlierMatches] = useState(0);
  const [previousCompleted, setPreviousCompleted] = useState(completedMatches);
  if (completedMatches !== previousCompleted) {
    if (completedMatches < previousCompleted) {
      setEarlierMatches(earlierMatches + previousCompleted);
    }
    setPreviousCompleted(completedMatches);
  }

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
    /** Partida em andamento: a salva no back, mais as completas desde que o jogo abriu */
    match: startMatch + earlierMatches + completedMatches,
    /** Acertos na partida em andamento */
    matchProgress: score % itemsPerMatch,
    /** Pontos ganhos desde o último recomeço */
    pointsEarned: completedMatches * pointsPerMatch,
  };
}
