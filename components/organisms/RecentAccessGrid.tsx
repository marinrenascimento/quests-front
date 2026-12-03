import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RecentSlot } from '@/components/atoms/RecentSlot';
import { DeckSummary } from '@/components/molecules/DeckSummary';
import { InfoCard } from '@/components/molecules/InfoCard';
import { FontFamily, Palette } from '@/constants/theme';
import { useMockupScale } from '@/hooks/useMockupScale';

/** Um deck ou uma prova respondidos recentemente, pronto para o cartão */
export type RecentAccessItem = {
  type: 'deck' | 'exam';
  id: string;
  title: string;
  /** Só nos decks (vazia, a linha continua ocupando o espaço, como em Meus Decks) */
  description?: string;
  /** Quantidade já formatada (ex.: "1 Card", "3 Questões") */
  countLabel: string;
};

type Props = {
  /** Itens respondidos recentemente (os mais recentes primeiro); os slots sem item ficam vazios */
  items?: RecentAccessItem[];
  onItemPress?: (item: RecentAccessItem) => void;
};

/** Os 2 últimos decks ou provas respondidos */
const SLOT_COUNT = 2;
const SLOT_INDEXES = Array.from({ length: SLOT_COUNT }, (_, index) => index);
// Medidas do mockup: cada quadrado ocupa o lugar de 4 dos antigos (2 x 2 slots de 34px com vão
// de 6,5px), um embaixo do outro, com o mesmo vão
const SLOT_SIZE = 34 * 2 + 6.5;
const GAP = 6.5;
/** Raio dos cantos em relação ao lado (o mesmo do quadrado vazio, RecentSlot) */
const RADIUS_RATIO = 0.065;
/** Espaço interno do cartão, em px do mockup da Help (menor que o das listagens) */
const CARD_PADDING = 4;

/**
 * Título "ACESSOS RECENTES" + 2 quadrados grandes, um embaixo do outro. Sem item, o quadrado é o
 * verde-escuro vazio; com item, vira o cartão verde-claro com baú das listagens (Meus Decks e
 * Minhas Provas) em tamanho compacto, do mesmo tamanho do quadrado: nome (cortado com
 * reticências), descrição (só deck) e quantidade. Tocar no cartão abre o deck ou a prova.
 */
export function RecentAccessGrid({ items = [], onItemPress }: Props) {
  const { scale } = useMockupScale();
  const slotSize = scale(SLOT_SIZE);
  const cardStyle = {
    width: slotSize,
    height: slotSize,
    borderRadius: slotSize * RADIUS_RATIO,
  };

  return (
    <View style={styles.container}>
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={1.2}
        style={[
          styles.title,
          {
            fontSize: scale(8.2),
            lineHeight: scale(9.6),
            letterSpacing: scale(0.9),
            marginBottom: scale(6.5),
          },
        ]}>
        {'ACESSOS\nRECENTES'}
      </Text>
      {/* Só 2 slots fixos: um .map simples basta (FlatList fica para listas longas) */}
      <View style={{ gap: scale(GAP) }}>
        {SLOT_INDEXES.map((index) => {
          const item = items[index];
          if (!item) {
            return <RecentSlot key={`empty-${index}`} size={slotSize} />;
          }
          return (
            <Pressable
              key={`${item.type}-${item.id}`}
              accessibilityRole="button"
              accessibilityLabel={`${item.title}, ${item.countLabel}`}
              disabled={!onItemPress}
              onPress={onItemPress ? () => onItemPress(item) : undefined}
              style={({ pressed }) => pressed && styles.pressed}>
              <InfoCard padding={CARD_PADDING} style={[styles.card, cardStyle]}>
                <DeckSummary
                  title={item.title}
                  description={item.description}
                  countLabel={item.countLabel}
                  size="compact"
                />
              </InfoCard>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  title: {
    fontFamily: FontFamily.homeCaption,
    textAlign: 'center',
    color: Palette.forest,
    includeFontPadding: false,
  },
  // Conteúdo centralizado na altura do quadrado (os textos têm uma linha só, com reticências)
  card: {
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
