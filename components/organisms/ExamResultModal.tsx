import { Modal, StyleSheet, View } from 'react-native';

import { BodyText } from '@/components/atoms/BodyText';
import { CornerFrame } from '@/components/atoms/CornerFrame';
import { IconTextButton } from '@/components/atoms/IconTextButton';
import { PixelText } from '@/components/atoms/PixelText';
import { ExamResultStat } from '@/components/molecules/ExamResultStat';
import { Palette } from '@/constants/theme';
import { HELP_MOCKUP_WIDTH, useMockupScale } from '@/hooks/useMockupScale';
import { formatThousands } from '@/utils/formatNumber';

type Props = {
  visible: boolean;
  /** Nome da prova, na moldura de cantos */
  examTitle: string;
  total: number;
  correct: number;
  wrong: number;
  /** Questões sem resposta: o quadro só aparece quando há alguma */
  blank: number;
  content: {
    title: string;
    totalLabel: string;
    correctLabel: string;
    wrongLabel: string;
    blankLabel: string;
    closeLabel: string;
  };
  /** Botão "Voltar" e voltar do Android */
  onClose: () => void;
};

// Mesmas medidas do ConfirmModal (escala da Help), para os dois modais da prova combinarem
const MARGIN = 24;
const RADIUS = 17;
const PADDING_HORIZONTAL = 20;
const PADDING_VERTICAL = 24;
const TITLE_SIZE = 17;
const TITLE_LINE_HEIGHT = 21.6;
const FRAME_TOP = 16;
const HIGHLIGHT_SIZE = 7;
const HIGHLIGHT_LETTER_SPACING = 1;
const HIGHLIGHT_LINE_HEIGHT = 13;
const STATS_TOP = 16;
const STATS_GAP = 8;
const BUTTON_TOP = 18;
const BUTTON_WIDTH = 120;
const MAX_WIDTH = 420;

/**
 * Resultado da prova entregue (RN-152): caixa branca no padrão do modal de confirmação, com o
 * título, o nome da prova na moldura de cantos e os números da correção em quadros de fonte
 * pixel: o total numa linha e, embaixo, acertos (verde), erros (vermelho) e, se houver, as em
 * branco (cinza). Um botão só fecha. Sem fundo escurecido, como o ConfirmModal.
 */
export function ExamResultModal({
  visible,
  examTitle,
  total,
  correct,
  wrong,
  blank,
  content,
  onClose,
}: Props) {
  const { scale } = useMockupScale(HELP_MOCKUP_WIDTH);
  const gap = { gap: scale(STATS_GAP) };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}>
      <View style={[styles.overlay, { paddingHorizontal: scale(MARGIN) }]}>
        <View
          accessibilityViewIsModal
          style={[
            styles.box,
            {
              borderRadius: scale(RADIUS),
              paddingHorizontal: scale(PADDING_HORIZONTAL),
              paddingVertical: scale(PADDING_VERTICAL),
              boxShadow: [
                {
                  offsetX: 0,
                  offsetY: scale(8),
                  blurRadius: scale(24),
                  color: Palette.modalShadowWide,
                },
                {
                  offsetX: 0,
                  offsetY: scale(2),
                  blurRadius: scale(6),
                  color: Palette.modalShadowNear,
                },
              ],
            },
          ]}>
          <BodyText
            size={scale(TITLE_SIZE)}
            lineHeight={scale(TITLE_LINE_HEIGHT)}
            weight="bold"
            align="center"
            accessibilityRole="header"
            style={styles.title}>
            {content.title}
          </BodyText>
          {examTitle ? (
            <View style={[styles.stretch, { marginTop: scale(FRAME_TOP) }]}>
              <CornerFrame>
                <PixelText
                  size={scale(HIGHLIGHT_SIZE)}
                  letterSpacing={scale(HIGHLIGHT_LETTER_SPACING)}
                  lineHeight={scale(HIGHLIGHT_LINE_HEIGHT)}
                  numberOfLines={2}
                  adjustsFontSizeToFit
                  color={Palette.forest}
                  style={styles.highlight}>
                  {examTitle}
                </PixelText>
              </CornerFrame>
            </View>
          ) : null}
          <View style={[styles.stretch, gap, { marginTop: scale(STATS_TOP) }]}>
            <View style={styles.row}>
              <ExamResultStat
                value={formatThousands(total)}
                label={content.totalLabel}
                color={Palette.forest}
              />
            </View>
            <View style={[styles.row, gap]}>
              <ExamResultStat
                value={formatThousands(correct)}
                label={content.correctLabel}
                color={Palette.examResultCorrect}
              />
              <ExamResultStat
                value={formatThousands(wrong)}
                label={content.wrongLabel}
                color={Palette.examResultWrong}
              />
              {blank > 0 ? (
                <ExamResultStat
                  value={formatThousands(blank)}
                  label={content.blankLabel}
                  color={Palette.examResultBlank}
                />
              ) : null}
            </View>
          </View>
          <View style={[styles.button, { width: scale(BUTTON_WIDTH), marginTop: scale(BUTTON_TOP) }]}>
            <IconTextButton label={content.closeLabel} onPress={onClose} variant="dialog" />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Sem cor de fundo: nada escurece atrás da caixa
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  box: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignItems: 'center',
    backgroundColor: Palette.white,
  },
  title: {
    alignSelf: 'stretch',
    textTransform: 'uppercase',
  },
  stretch: {
    alignSelf: 'stretch',
  },
  highlight: {
    alignSelf: 'stretch',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
  },
  button: {
    flexDirection: 'row',
    maxWidth: '100%',
  },
});
