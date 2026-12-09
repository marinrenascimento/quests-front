import { StyleSheet, View } from 'react-native';

import { LevelIcon } from '@/components/atoms/LevelIcon';
import { PixelNumber, pixelNumberWidth } from '@/components/atoms/PixelNumber';
import { PixelText } from '@/components/atoms/PixelText';
import { UserAvatar } from '@/components/atoms/UserAvatar';
import { RANK_LEVEL_LABELS, RankLevel, RANKING_SIZE } from '@/constants/ranking';
import { Palette } from '@/constants/theme';
import { formatThousands } from '@/utils/formatNumber';

type Props = {
  position: number;
  name: string;
  points: number;
  level: RankLevel;
  /** dp equivalentes a 1px do mockup do Rank */
  unit: number;
  /** Avatar e fundo escolhidos pelo jogador; sem escolha, o padrão */
  avatarId: string | null;
  backgroundId: string | null;
};

// Medidas do mockup do Rank, em px
/** Altura da linha: a lista do Rank (RankingList) mede a sua janela de rolagem por ela */
export const RANKING_ROW_HEIGHT = 43.4;
const ROW_HEIGHT = RANKING_ROW_HEIGHT;
const ROW_RADIUS = 8;
const PADDING_LEFT = 10.5;
const PADDING_RIGHT = 6.7;
const NUMBER_SIZE = 28;
/**
 * Largura fixa da área do número: a do maior número da lista (1 a 20, RN-099). Assim avatar, nome,
 * pontos e pedra ficam alinhados em todas as linhas, e as posições ficam centralizadas no mesmo eixo.
 */
const NUMBER_SLOT_WIDTH = Math.max(
  ...Array.from({ length: RANKING_SIZE }, (_, index) => pixelNumberWidth(index + 1, NUMBER_SIZE)),
);
const AVATAR_SIZE = 31.4;
const AVATAR_GAP = 8;
const NAME_GAP = 8.6;
const NAME_SIZE = 9.5;
const NAME_LETTER_SPACING = 0.8;
const NAME_POINTS_GAP = 6;
const POINTS_SIZE = 6.5;
const POINTS_LETTER_SPACING = 0.2;
const LEVEL_SIZE = 4.4;
const LEVEL_LETTER_SPACING = 0.3;
const POINTS_LEVEL_GAP = 3.5;
const ICON_GAP = 10.7;
/** Caixa fixa do ícone: a pontuação fica alinhada em todas as linhas, qualquer que seja a pedra */
const ICON_BOX_WIDTH = 30;
const ICON_SIZE = 26;
/** Menor tamanho (dp) do nome do nível, para continuar legível em telas baixas */
const MIN_LEVEL_FONT = 5;

/** Linha da lista do ranking: posição, avatar, nome, pontuação com nível e pedra do nível. */
export function RankingRow({
  position,
  name,
  points,
  level,
  unit,
  avatarId,
  backgroundId,
}: Props) {
  return (
    <View
      style={[
        styles.row,
        {
          height: ROW_HEIGHT * unit,
          borderRadius: ROW_RADIUS * unit,
          paddingLeft: PADDING_LEFT * unit,
          paddingRight: PADDING_RIGHT * unit,
        },
      ]}>
      <View style={[styles.numberSlot, { width: NUMBER_SLOT_WIDTH * unit }]}>
        <PixelNumber number={position} size={NUMBER_SIZE * unit} />
      </View>
      <View style={{ marginLeft: AVATAR_GAP * unit }}>
        <UserAvatar avatarId={avatarId} backgroundId={backgroundId} size={AVATAR_SIZE * unit} />
      </View>
      <PixelText
        size={NAME_SIZE * unit}
        letterSpacing={NAME_LETTER_SPACING * unit}
        color={Palette.white}
        style={[styles.name, { marginLeft: NAME_GAP * unit, marginRight: NAME_POINTS_GAP * unit }]}>
        {name}
      </PixelText>
      <View style={styles.score}>
        <PixelText
          size={POINTS_SIZE * unit}
          letterSpacing={POINTS_LETTER_SPACING * unit}
          color={Palette.white}>
          {formatThousands(points)}
        </PixelText>
        <PixelText
          size={Math.max(LEVEL_SIZE * unit, MIN_LEVEL_FONT)}
          letterSpacing={LEVEL_LETTER_SPACING * unit}
          color={Palette.white}
          style={{ marginTop: POINTS_LEVEL_GAP * unit }}>
          {RANK_LEVEL_LABELS[level]}
        </PixelText>
      </View>
      <View style={[styles.iconBox, { width: ICON_BOX_WIDTH * unit, marginLeft: ICON_GAP * unit }]}>
        <LevelIcon level={level} size={ICON_SIZE * unit} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.forest,
  },
  numberSlot: {
    alignItems: 'center',
  },
  // Ocupa o espaço que sobra; nomes longos terminam em reticências (minWidth 0: o nome encolhe em
  // vez de empurrar os pontos e a pedra para fora da linha)
  name: {
    flex: 1,
    minWidth: 0,
  },
  score: {
    alignItems: 'center',
  },
  iconBox: {
    alignItems: 'center',
  },
});
