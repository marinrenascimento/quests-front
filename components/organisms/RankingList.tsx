import { FlatList, Platform, StyleSheet, ViewStyle } from 'react-native';

import { RANKING_ROW_HEIGHT, RankingRow } from '@/components/molecules/RankingRow';
import { rankLevelForCoins, RankingEntry } from '@/constants/ranking';
import { Palette } from '@/constants/theme';

type Props = {
  entries: RankingEntry[];
  /** dp equivalentes a 1px do mockup do Rank */
  unit: number;
};

/** Vão entre as linhas, em px do mockup */
const ROW_GAP = 9;
/** Linhas inteiras visíveis de cada vez: a 5ª em diante aparece rolando a lista */
const VISIBLE_ROWS = 4;
/** Altura da janela da lista: 4 linhas e os 3 vãos entre elas (os 200,6 px do mockup) */
const LIST_HEIGHT = VISIBLE_ROWS * RANKING_ROW_HEIGHT + (VISIBLE_ROWS - 1) * ROW_GAP;

/**
 * No navegador, a barra de rolagem fina e nas cores do tema. As propriedades são CSS (o
 * react-native-web as repassa) e não existem no celular, que usa o indicador do sistema.
 */
const webScrollbar =
  Platform.OS === 'web'
    ? ({ scrollbarWidth: 'thin', scrollbarColor: `${Palette.forest} ${Palette.sage}` } as ViewStyle)
    : undefined;

/**
 * Lista do ranking numa janela de altura fixa, com rolagem própria (toque e roda do mouse):
 * mostra 4 linhas inteiras por vez, e a tela não cresce com a quantidade de jogadores.
 */
export function RankingList({ entries, unit }: Props) {
  return (
    <FlatList
      data={entries}
      keyExtractor={(entry) => entry.id}
      renderItem={({ item }) => (
        <RankingRow
          position={item.position}
          name={item.name}
          points={item.points}
          level={rankLevelForCoins(item.points)}
          unit={unit}
          avatarId={item.avatarId}
          backgroundId={item.backgroundId}
        />
      )}
      style={[styles.list, { height: LIST_HEIGHT * unit }, webScrollbar]}
      contentContainerStyle={{ gap: ROW_GAP * unit }}
      // Linhas de altura fixa: a FlatList não precisa medir cada uma
      getItemLayout={(_, index) => ({
        length: RANKING_ROW_HEIGHT * unit,
        offset: (RANKING_ROW_HEIGHT + ROW_GAP) * unit * index,
        index,
      })}
      bounces={false}
      // Android: rola dentro da tela mesmo se ela estiver dentro de outra área de rolagem
      nestedScrollEnabled
    />
  );
}

const styles = StyleSheet.create({
  list: {
    alignSelf: 'stretch',
    flexGrow: 0,
  },
});
