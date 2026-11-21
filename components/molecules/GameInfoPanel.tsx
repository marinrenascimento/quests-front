import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { BodyText } from '@/components/atoms/BodyText';
import { PixelText } from '@/components/atoms/PixelText';
import { Palette } from '@/constants/theme';
import { HELP_MOCKUP_WIDTH, useMockupScale } from '@/hooks/useMockupScale';

type Props = {
  name: string;
  description: string;
  style?: StyleProp<ViewStyle>;
};

// Medidas em px do mockup da Help (a tela Jogos não tem mockup)
const RADIUS = 12;
const PADDING_HORIZONTAL = 14;
const PADDING_VERTICAL = 13;
const NAME_SIZE = 9;
const NAME_LETTER_SPACING = 0.6;
const DESCRIPTION_TOP = 8;

/** Retângulo verde da tela Jogos, abaixo do quadrado grande: o título e a descrição do jogo. */
export function GameInfoPanel({ name, description, style }: Props) {
  const { scale } = useMockupScale(HELP_MOCKUP_WIDTH);

  return (
    <View
      style={[
        styles.panel,
        {
          borderRadius: scale(RADIUS),
          paddingHorizontal: scale(PADDING_HORIZONTAL),
          paddingVertical: scale(PADDING_VERTICAL),
        },
        style,
      ]}>
      <PixelText
        size={scale(NAME_SIZE)}
        letterSpacing={scale(NAME_LETTER_SPACING)}
        numberOfLines={0}
        color={Palette.white}>
        {name}
      </PixelText>
      <BodyText style={[styles.description, { marginTop: scale(DESCRIPTION_TOP) }]}>
        {description}
      </BodyText>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: Palette.forest,
  },
  description: {
    color: Palette.white,
  },
});
