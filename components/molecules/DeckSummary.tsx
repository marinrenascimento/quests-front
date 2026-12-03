import { Image, StyleSheet, Text, View } from 'react-native';

import { BodyText } from '@/components/atoms/BodyText';
import { PixelText } from '@/components/atoms/PixelText';
import { FontFamily, Palette } from '@/constants/theme';
import { HELP_MOCKUP_WIDTH, useMockupScale } from '@/hooks/useMockupScale';

type Props = {
  title: string;
  /**
   * Linha de descrição (Meus Decks). Vazia, a linha continua ocupando o espaço; sem a prop
   * (ex.: Minhas Provas), a linha não existe.
   */
  description?: string;
  /** Quantidade já formatada (ex.: "53 cards"); exibida em caixa alta */
  countLabel: string;
  /**
   * Máximo de linhas do título (padrão: 1, como em Meus Decks). Com mais, o espaço de todas as
   * linhas fica reservado, para os cartões terem a mesma altura. A fonte é a mesma em todos os
   * cartões: o que não couber é cortado com reticências.
   */
  titleLines?: number;
  /** Posição da quantidade (padrão: centralizada, como em Meus Decks) */
  countAlign?: 'center' | 'right';
  /**
   * 'regular': cartões das listagens. 'compact': o mesmo cartão em tamanho menor, para caber num
   * quadrado da coluna "Acessos Recentes" da Home (baú, fontes e espaços menores; o título fica
   * numa linha só). Padrão: 'regular'.
   */
  size?: 'regular' | 'compact';
};

// Mesma imagem para todos os decks (um require só, carregado uma vez)
const CHEST = require('@/assets/images/outros/bau.png');
/** bau.png tem 1410 x 1115 px */
const CHEST_ASPECT_RATIO = 1410 / 1115;
/** Texto da linha de descrição quando o deck não tem descrição (espaço sem quebra) */
const NO_DESCRIPTION = ' ';
// Medidas do mockup de Meus Decks convertidas para a escala da Help, em px. 'chestWidth' é a
// largura do baú em relação ao cartão. 'titleLineHeight' é a altura de cada linha do título
// quando ele pode quebrar; 'countGapNoDescription', o espaço entre o título e a quantidade
// quando não há linha de descrição.
const METRICS = {
  regular: {
    chestWidth: '60%',
    titleGap: 7,
    titleSize: 4.4,
    titleLetterSpacing: 0.45,
    titleLineHeight: 7,
    descriptionGap: 8,
    descriptionSize: 8.2,
    descriptionLineHeight: 10.5,
    countGap: 5,
    countGapNoDescription: 8,
    countSize: 8,
    countLineHeight: 10,
    countLetterSpacing: 1,
    bottom: 4,
  },
  // Cabe num quadrado de 74,5px do mockup da Home (cerca de 65px úteis na escala da Help)
  compact: {
    chestWidth: '46%',
    titleGap: 4,
    titleSize: 4,
    titleLetterSpacing: 0.3,
    titleLineHeight: 6,
    descriptionGap: 3,
    descriptionSize: 6.4,
    descriptionLineHeight: 8.5,
    countGap: 3,
    countGapNoDescription: 5,
    countSize: 6,
    countLineHeight: 8,
    countLetterSpacing: 0.5,
    bottom: 0,
  },
} as const;

/**
 * Conteúdo do cartão com baú (um deck em Meus Decks, uma prova em Minhas Provas): baú no topo,
 * título (fonte pixel), descrição opcional (uma linha com reticências) e a quantidade. O título
 * reserva a altura de todas as suas linhas e os outros textos têm uma linha só, então todos os
 * cartões ficam com a mesma altura.
 */
export function DeckSummary({
  title,
  description,
  countLabel,
  titleLines = 1,
  countAlign = 'center',
  size = 'regular',
}: Props) {
  const { scale } = useMockupScale(HELP_MOCKUP_WIDTH);
  const metrics = METRICS[size];
  const multilineTitle = titleLines > 1;
  const hasDescription = description !== undefined;
  const titleSize = scale(metrics.titleSize);
  const titleLineHeight = scale(metrics.titleLineHeight);

  const titleText = (
    <PixelText
      size={titleSize}
      letterSpacing={scale(metrics.titleLetterSpacing)}
      color={Palette.forest}
      numberOfLines={titleLines}
      lineHeight={multilineTitle ? titleLineHeight : undefined}
      style={
        multilineTitle
          ? styles.centered
          : [styles.centered, { marginTop: scale(metrics.titleGap) }]
      }>
      {title}
    </PixelText>
  );

  return (
    <View style={[styles.container, { paddingBottom: scale(metrics.bottom) }]}>
      {/* A caixa define o tamanho (60% da largura, proporção do arquivo); a imagem só preenche */}
      <View style={[styles.chestBox, { width: metrics.chestWidth }]}>
        {/* Decorativo: o cartão já tem o rótulo para o leitor de tela */}
        <Image source={CHEST} resizeMode="contain" accessible={false} style={styles.chest} />
      </View>
      {multilineTitle ? (
        // Altura de todas as linhas (a 1ª com a altura da fonte, como no PixelText), com o
        // título centralizado nela: um nome curto ocupa o mesmo espaço de um longo
        <View
          style={[
            styles.titleBox,
            {
              marginTop: scale(metrics.titleGap),
              minHeight: (titleLines - 1) * titleLineHeight + titleSize,
            },
          ]}>
          {titleText}
        </View>
      ) : (
        titleText
      )}
      {hasDescription ? (
        <BodyText
          size={scale(metrics.descriptionSize)}
          lineHeight={scale(metrics.descriptionLineHeight)}
          numberOfLines={1}
          style={[styles.description, { marginTop: scale(metrics.descriptionGap) }]}>
          {/* Descrição vazia (é opcional no cadastro): espaço sem quebra, para a linha continuar
              ocupando a altura e o cartão ficar do mesmo tamanho dos outros */}
          {description || NO_DESCRIPTION}
        </BodyText>
      ) : null}
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
        style={[
          styles.count,
          countAlign === 'right' && styles.countRight,
          {
            marginTop: scale(hasDescription ? metrics.countGap : metrics.countGapNoDescription),
            fontSize: scale(metrics.countSize),
            lineHeight: scale(metrics.countLineHeight),
            letterSpacing: scale(metrics.countLetterSpacing),
          },
        ]}>
        {countLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  chestBox: {
    aspectRatio: CHEST_ASPECT_RATIO,
  },
  chest: {
    width: '100%',
    height: '100%',
  },
  centered: {
    alignSelf: 'stretch',
    textAlign: 'center',
  },
  titleBox: {
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  description: {
    alignSelf: 'stretch',
  },
  countRight: {
    alignSelf: 'flex-end',
  },
  count: {
    fontFamily: FontFamily.statValue,
    color: Palette.forest,
    textTransform: 'uppercase',
  },
});
