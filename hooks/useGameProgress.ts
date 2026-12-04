import type { GameId } from '@/constants/games';
import { useApiQuery } from '@/hooks/useApiQuery';

type GameProgress = { gameId: GameId; currentMatch: number };

/** Partida de quem nunca completou nenhuma (RN-370) */
const FIRST_MATCH = 1;

/**
 * A partida em que o jogador parou no jogo (RN-370), guardada no back: ao abrir a partida, ele
 * continua nela, do início. É buscada de novo a cada vez que a tela do jogo abre. null enquanto
 * carrega.
 */
export function useGameProgress(gameId: GameId): number | null {
  const progress = useApiQuery<{ items: GameProgress[] }>('/games/progress');
  if (!progress.data) {
    return null;
  }
  return progress.data.items.find((item) => item.gameId === gameId)?.currentMatch ?? FIRST_MATCH;
}
