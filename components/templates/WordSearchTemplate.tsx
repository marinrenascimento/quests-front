import { StatusBar } from 'expo-status-bar';
import { Image, StyleSheet, View } from 'react-native';

import { Toast } from '@/components/molecules/Toast';
import { WordSearchBoard } from '@/components/organisms/WordSearchBoard';
import { MAGE_GAME_SCENE, WordSearchContent } from '@/constants/games';
import { Palette } from '@/constants/theme';
import type { useWordSearchGame } from '@/hooks/useWordSearchGame';

type Props = {
  scene: typeof MAGE_GAME_SCENE;
  content: WordSearchContent;
  /** Estado e ações da partida (useWordSearchGame) */
  game: ReturnType<typeof useWordSearchGame>;
  onExit: () => void;
};

/** O aviso some sozinho, e o tempo do próximo caça-palavras é contado no useWordSearchGame */
const noop = () => {};

/**
 * Template da partida do Mago da Ciência: tela cheia, sem TopBar, com o cenário atrás e o painel por
 * cima. O mago não aparece na partida, para não disputar espaço com a grade. A barra de status fica
 * clara porque o fundo é escuro.
 */
export function WordSearchTemplate({ scene, content, game, onExit }: Props) {
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Image source={scene.background} resizeMode="cover" style={styles.background} />
      <WordSearchBoard content={content} game={game} onExit={onExit} />
      <View pointerEvents="none" style={styles.toast}>
        <Toast
          message={content.completedToast}
          visible={game.phase === 'completed'}
          onHide={noop}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Mesmo tom escuro do cenário, para não piscar claro enquanto a imagem carrega
  screen: {
    flex: 1,
    backgroundColor: Palette.forest,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  // No meio da tela, por cima da grade
  toast: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
