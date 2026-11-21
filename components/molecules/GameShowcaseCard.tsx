import { ImageSourcePropType, Pressable, StyleSheet } from 'react-native';

import { GameSceneImage } from '@/components/atoms/GameSceneImage';
import { Palette } from '@/constants/theme';
import { HELP_MOCKUP_WIDTH, useMockupScale } from '@/hooks/useMockupScale';
import type { TrimmedImageSpec } from '@/utils/trimmedImage';

type Props = {
  name: string;
  /** Lido pelo leitor de tela, depois do nome */
  accessibilityHint: string;
  image: TrimmedImageSpec;
  background: ImageSourcePropType;
  /** Lado do quadrado, em dp */
  size: number;
  /** Multiplica o tamanho do personagem (padrão: 1) */
  characterScale?: number;
  onPress: () => void;
};

// Medidas em px do mockup da Help (a tela Jogos não tem mockup)
const RADIUS = 12;
/** Fração do lado que o personagem pode ocupar */
const CHARACTER_FILL = 0.62;
/** Distância do personagem até a base: perto do chão, com uma folga para não encostar na borda */
const CHARACTER_BOTTOM = 0.05;

/**
 * Quadrado grande da tela Jogos: o cenário e o personagem, perto da base. O título e a descrição
 * ficam fora dele, no retângulo verde de baixo (GameInfoPanel). O quadrado inteiro é o botão que
 * abre o jogo.
 */
export function GameShowcaseCard({
  name,
  accessibilityHint,
  image,
  background,
  size,
  characterScale = 1,
  onPress,
}: Props) {
  const { scale } = useMockupScale(HELP_MOCKUP_WIDTH);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { width: size, height: size, borderRadius: scale(RADIUS) },
        pressed && styles.pressed,
      ]}>
      <GameSceneImage
        background={background}
        character={image}
        size={size}
        characterFill={CHARACTER_FILL * characterScale}
        characterBottom={CHARACTER_BOTTOM}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    backgroundColor: Palette.forest,
  },
  pressed: {
    opacity: 0.9,
  },
});
