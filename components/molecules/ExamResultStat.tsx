import { StyleSheet, View } from 'react-native';

import { BodyText } from '@/components/atoms/BodyText';
import { PixelText } from '@/components/atoms/PixelText';
import { Palette } from '@/constants/theme';
import { HELP_MOCKUP_WIDTH, useMockupScale } from '@/hooks/useMockupScale';

type Props = {
  /** Valor já formatado (ex.: "12") */
  value: string;
  label: string;
  /** Cor do número e da faixa do topo (ex.: verde nos acertos, vermelho nos erros) */
  color: string;
};

// Medidas na escala da Help, em px (mesma escala do modal de confirmação)
const BORDER = 2;
const ACCENT = 4;
const RADIUS = 4;
const PADDING_VERTICAL = 9;
const PADDING_HORIZONTAL = 4;
const VALUE_SIZE = 15;
const LABEL_TOP = 7;
const LABEL_SIZE = 9.5;
const LABEL_LINE_HEIGHT = 12;

/**
 * Um número do resultado da prova: caixinha clara com borda verde escura e cantos quase retos
 * (visual pixel), uma faixa colorida no topo, o número em fonte pixel e o rótulo embaixo.
 * Ocupa a largura que o pai der.
 */
export function ExamResultStat({ value, label, color }: Props) {
  const { scale } = useMockupScale(HELP_MOCKUP_WIDTH);

  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[
        styles.box,
        {
          borderWidth: scale(BORDER),
          borderTopWidth: scale(ACCENT),
          borderTopColor: color,
          borderRadius: scale(RADIUS),
          paddingVertical: scale(PADDING_VERTICAL),
          paddingHorizontal: scale(PADDING_HORIZONTAL),
        },
      ]}>
      <PixelText size={scale(VALUE_SIZE)} color={color} adjustsFontSizeToFit style={styles.text}>
        {value}
      </PixelText>
      <BodyText
        size={scale(LABEL_SIZE)}
        lineHeight={scale(LABEL_LINE_HEIGHT)}
        weight="bold"
        align="center"
        numberOfLines={2}
        style={[styles.text, { marginTop: scale(LABEL_TOP) }]}>
        {label}
      </BodyText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Palette.examOption,
    borderColor: Palette.forest,
  },
  text: {
    alignSelf: 'stretch',
    textAlign: 'center',
  },
});
