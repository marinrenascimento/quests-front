import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { ConfirmModal } from '@/components/organisms/ConfirmModal';
import { SpellingGameTemplate } from '@/components/templates/SpellingGameTemplate';
import {
  DEFAULT_GAME_DIFFICULTY,
  EXIT_GAME_CONFIRM_CONTENT,
  GAME_OVER_CONTENT,
  GOBLIN_GAME_SCENE,
  isGameDifficulty,
  SPELLING_GAME_CONTENT,
  type SpellingWord,
} from '@/constants/games';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useGameProgress } from '@/hooks/useGameProgress';
import { useLeaveConfirm } from '@/hooks/useLeaveConfirm';
import { useSpellingGame } from '@/hooks/useSpellingGame';
import { formatCount } from '@/utils/formatCount';

/** Lista vazia estável, enquanto as palavras não chegam */
const NO_WORDS: SpellingWord[] = [];

/** Partida do Goblin Ortográfico, aberta pelo "Jogar" da preparação (regras: RN-291 a RN-301) */
export default function SpellingGameScreen() {
  const router = useRouter();
  const { dificuldade } = useLocalSearchParams<{ dificuldade?: string }>();
  // Aberta sem nível válido (ex.: link direto): joga no nível padrão
  const difficulty = isGameDifficulty(dificuldade) ? dificuldade : DEFAULT_GAME_DIFFICULTY;
  // Palavras do nível, guardadas no back (RN-298)
  const content = useApiQuery<{ items: SpellingWord[] }>(
    `/games/spelling/words?difficulty=${difficulty}`,
  );
  const words = useMemo(() => content.data?.items ?? NO_WORDS, [content.data]);
  // Partida em que o jogador parou (RN-370): o jogo continua nela, do início
  const startMatch = useGameProgress('goblin-ortografico');
  const game = useSpellingGame(words, difficulty, startMatch ?? 1);
  const [exitVisible, setExitVisible] = useState(false);
  // Saindo da tela: esconde o modal do fim de jogo antes de navegar
  const [closing, setClosing] = useState(false);
  const openExit = useCallback(() => setExitVisible(true), []);
  const over = game.phase === 'over';

  // Voltar do Android e gesto: com palavra corrigida ou vida perdida, perguntam antes de sair
  useLeaveConfirm({ enabled: game.hasProgress, onRequestLeave: openExit });

  const leave = () => {
    // Volta para a preparação (que fica por baixo, com o nível escolhido); aberta sem histórico
    // (ex.: link direto), vai para ela
    if (router.canDismiss()) {
      router.back();
    } else {
      router.replace('/(tabs)/jogos/goblin');
    }
  };

  // Palavras ou partida salva ainda chegando: nada na tela por um instante
  if (!content.data || startMatch === null) {
    return null;
  }

  return (
    <>
      <SpellingGameTemplate
        scene={GOBLIN_GAME_SCENE}
        content={SPELLING_GAME_CONTENT}
        game={game}
        // Sem nada a perder, não há o que confirmar: sai direto
        onExit={game.hasProgress ? openExit : leave}
      />
      <ConfirmModal
        visible={exitVisible && !over}
        title={EXIT_GAME_CONFIRM_CONTENT.title}
        confirmLabel={EXIT_GAME_CONFIRM_CONTENT.confirmLabel}
        cancelLabel={EXIT_GAME_CONFIRM_CONTENT.cancelLabel}
        // Fecha antes de navegar, para o modal não aparecer durante a troca de tela
        onConfirm={() => {
          setExitVisible(false);
          leave();
        }}
        // Só fecha: a partida continua como estava
        onCancel={() => setExitVisible(false)}
      />
      <ConfirmModal
        visible={over && !closing}
        title={GAME_OVER_CONTENT.title}
        highlight={formatCount(game.score, SPELLING_GAME_CONTENT.gameOverLabels)}
        description={formatCount(game.pointsEarned, SPELLING_GAME_CONTENT.pointsEarnedLabels)}
        confirmLabel={GAME_OVER_CONTENT.playAgainLabel}
        cancelLabel={GAME_OVER_CONTENT.exitLabel}
        onConfirm={() => {
          setExitVisible(false);
          game.restart();
        }}
        // Também é o voltar do Android com o modal aberto
        onCancel={() => {
          setClosing(true);
          leave();
        }}
      />
    </>
  );
}
