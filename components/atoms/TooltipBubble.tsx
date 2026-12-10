import { LayoutChangeEvent, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { FontFamily, Palette } from '@/constants/theme';
import { HELP_MOCKUP_WIDTH, useMockupScale } from '@/hooks/useMockupScale';

type Props = {
  text: string;
  /** Distância da ponta até a borda esquerda do balão, em dp */
  arrowOffset: number;
  /** Largura do balão, para quem o posiciona */
  onWidth: (width: number) => void;
  /** Posição (o balão não ocupa espaço: quem usa o põe em posição absoluta) */
  style?: StyleProp<ViewStyle>;
};

// Medidas em px do mockup da Help
const TEXT_SIZE = 8.5;
const LINE_HEIGHT = 11;
const PADDING_H = 7;
const PADDING_V = 4;
const RADIUS = 5;
const ARROW = 4;

/**
 * Balão com uma frase curta e a ponta para baixo, em verde escuro com o texto branco. Não recebe
 * toques: quem está embaixo continua respondendo.
 */
export function TooltipBubble({ text, arrowOffset, onWidth, style }: Props) {
  const { scale } = useMockupScale(HELP_MOCKUP_WIDTH);
  const arrow = scale(ARROW);

  return (
    <View
      pointerEvents="none"
      onLayout={(event: LayoutChangeEvent) => onWidth(event.nativeEvent.layout.width)}
      style={[styles.wrapper, style]}>
      <View
        style={[
          styles.box,
          {
            borderRadius: scale(RADIUS),
            paddingHorizontal: scale(PADDING_H),
            paddingVertical: scale(PADDING_V),
          },
        ]}>
        <Text
          numberOfLines={1}
          style={[styles.text, { fontSize: scale(TEXT_SIZE), lineHeight: scale(LINE_HEIGHT) }]}>
          {text}
        </Text>
      </View>
      {/* Ponta: triângulo feito com as bordas de uma View sem tamanho */}
      <View
        style={[
          styles.arrow,
          {
            left: arrowOffset - arrow,
            borderLeftWidth: arrow,
            borderRightWidth: arrow,
            borderTopWidth: arrow,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'flex-start',
  },
  box: {
    backgroundColor: Palette.forest,
  },
  text: {
    fontFamily: FontFamily.bodyBold,
    color: Palette.white,
  },
  arrow: {
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: Palette.forest,
  },
});
