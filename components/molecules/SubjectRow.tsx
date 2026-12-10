import { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';

import { BodyText } from '@/components/atoms/BodyText';
import { ProgressBar } from '@/components/atoms/ProgressBar';
import { TooltipBubble } from '@/components/atoms/TooltipBubble';
import { HELP_MOCKUP_WIDTH, useMockupScale } from '@/hooks/useMockupScale';

type Props = {
  subject: string;
  /** Questões acertadas e respondidas na matéria: a parte verde é acertadas ÷ respondidas */
  correct: number;
  total: number;
  /** Balão sobre a barra (ex.: "12/23 acertadas"). Sem texto, não aparece. */
  tooltip?: string;
  /** Lido pelo leitor de tela ao focar a barra */
  accessibilityLabel: string;
  /** Toque em qualquer ponto da barra, na parte verde ou na branca */
  onPress: () => void;
};

// Medidas do mockup dos Relatórios convertidas para a escala da Help, em px
/** Coluna fixa dos nomes: todas as barras começam no mesmo ponto */
const NAME_WIDTH = 56;
const NAME_SIZE = 9.5;
const NAME_LINE_HEIGHT = 12;
const NAME_GAP = 6;
const BAR_HEIGHT = 8.5;
/** Área de toque além da barra, em cima e embaixo (a barra é fina) */
const TOUCH_SLOP = 8;
/** Vão entre a ponta do balão e a barra */
const TOOLTIP_GAP = 3;

/**
 * Linha de matéria: nome alinhado à direita da coluna fixa e a barra de desempenho. Tocar na barra
 * mostra o balão acima dela, com a ponta no fim da parte verde. O balão fica por cima das outras
 * linhas, sem empurrar nada.
 */
export function SubjectRow({ subject, correct, total, tooltip, accessibilityLabel, onPress }: Props) {
  const { scale } = useMockupScale(HELP_MOCKUP_WIDTH);
  const [barWidth, setBarWidth] = useState(0);
  const [bubbleWidth, setBubbleWidth] = useState(0);
  const fraction = total > 0 ? correct / total : 0;
  // O balão aponta para o fim da parte verde, sem sair da largura da barra
  const fillEnd = barWidth * fraction;
  const left = Math.min(Math.max(fillEnd - bubbleWidth / 2, 0), Math.max(barWidth - bubbleWidth, 0));
  const arrowInset = scale(6);
  const arrowOffset = Math.min(Math.max(fillEnd - left, arrowInset), bubbleWidth - arrowInset);
  const slop = scale(TOUCH_SLOP);

  return (
    <View style={styles.row}>
      <BodyText
        size={scale(NAME_SIZE)}
        lineHeight={scale(NAME_LINE_HEIGHT)}
        align="right"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{ width: scale(NAME_WIDTH), marginRight: scale(NAME_GAP) }}>
        {subject}
      </BodyText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        hitSlop={{ top: slop, bottom: slop }}
        onPress={onPress}
        onLayout={(event: LayoutChangeEvent) => setBarWidth(event.nativeEvent.layout.width)}
        style={styles.bar}>
        <ProgressBar progress={fraction} height={scale(BAR_HEIGHT)} />
        {tooltip ? (
          <TooltipBubble
            text={tooltip}
            arrowOffset={arrowOffset}
            onWidth={setBubbleWidth}
            style={[
              styles.tooltip,
              { left, marginBottom: scale(TOOLTIP_GAP) },
              // Até medir a largura, fica invisível (senão apareceria fora do lugar por um instante)
              bubbleWidth === 0 && styles.measuring,
            ]}
          />
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bar: {
    flex: 1,
  },
  tooltip: {
    position: 'absolute',
    bottom: '100%',
    zIndex: 1,
  },
  measuring: {
    opacity: 0,
  },
});
