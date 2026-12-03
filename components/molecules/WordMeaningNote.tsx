import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { BodyText } from '@/components/atoms/BodyText';
import { Palette } from '@/constants/theme';
import { HELP_MOCKUP_WIDTH, useMockupScale } from '@/hooks/useMockupScale';

type Props = {
  title: string;
  meaning: string;
  /** Lido pelo leitor de tela */
  accessibilityLabel: string;
  /** Posição e largura */
  style?: StyleProp<ViewStyle>;
};

// Medidas em px do mockup da Help (o jogo não tem mockup)
const TEXT_SIZE = 8.5;
const TEXT_LINE_HEIGHT = 11;
const RADIUS = 8;
const PADDING_HORIZONTAL = 8;
const PADDING_VERTICAL = 6;
const TITLE_GAP = 2;

/**
 * Nota pequena com o significado da palavra do Goblin Ortográfico: o título em amarelo e o texto em
 * branco, sobre o mesmo fundo escuro da palavra errada.
 */
export function WordMeaningNote({ title, meaning, accessibilityLabel, style }: Props) {
  const { scale } = useMockupScale(HELP_MOCKUP_WIDTH);
  const size = scale(TEXT_SIZE);
  const lineHeight = scale(TEXT_LINE_HEIGHT);

  return (
    <View
      accessible
      accessibilityLiveRegion="polite"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.note,
        {
          borderRadius: scale(RADIUS),
          paddingHorizontal: scale(PADDING_HORIZONTAL),
          paddingVertical: scale(PADDING_VERTICAL),
        },
        style,
      ]}>
      <BodyText
        size={size}
        lineHeight={lineHeight}
        weight="bold"
        style={[styles.title, { marginBottom: scale(TITLE_GAP) }]}>
        {title}
      </BodyText>
      <BodyText size={size} lineHeight={lineHeight} style={styles.text}>
        {meaning}
      </BodyText>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    backgroundColor: Palette.gameEquationBackground,
  },
  title: {
    color: Palette.examYellow,
  },
  text: {
    color: Palette.white,
  },
});
