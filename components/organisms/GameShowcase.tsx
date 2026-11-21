import { useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  View,
} from 'react-native';

import { GameIconButton } from '@/components/molecules/GameIconButton';
import { GameInfoPanel } from '@/components/molecules/GameInfoPanel';
import { GameShowcaseCard } from '@/components/molecules/GameShowcaseCard';
import type { GameInfo } from '@/constants/games';
import { useLayoutPadding } from '@/hooks/useLayoutPadding';
import { HELP_MOCKUP_WIDTH, useMockupScale } from '@/hooks/useMockupScale';

type Props = {
  games: GameInfo[];
  /** Toque no quadrado grande */
  onGamePress: (game: GameInfo) => void;
  /** Rótulo do ícone de um jogo, lido pelo leitor de tela */
  iconLabel: (name: string) => string;
  /** Frase do quadrado grande, lida pelo leitor de tela */
  playHint: (description: string) => string;
};

// Medidas em px do mockup da Help (a tela Jogos não tem mockup)
const PANEL_TOP = 11;
const ICONS_TOP = 14;
const ICONS_GAP = 11;

/**
 * Vitrine da tela Jogos: um quadrado grande que mostra um jogo por vez (cenário e personagem),
 * arrastando para o lado; abaixo, o retângulo verde com o título e a descrição do jogo em exibição;
 * e, por fim, os ícones dos jogos. O ícone do jogo em exibição fica em destaque, e tocar em outro
 * leva o quadrado grande até ele. Tocar no quadrado grande abre o jogo.
 */
export function GameShowcase({ games, onGamePress, iconLabel, playHint }: Props) {
  const { scale } = useMockupScale(HELP_MOCKUP_WIDTH);
  const { layoutWidth, paddingHorizontal } = useLayoutPadding();
  const listRef = useRef<FlatList<GameInfo>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const side = layoutWidth - paddingHorizontal * 2;
  const iconsGap = scale(ICONS_GAP);
  const iconSize = Math.floor((side - iconsGap * (games.length - 1)) / games.length);

  // Pelo onScroll (e não ao fim da rolagem): o destaque do ícone acompanha o dedo
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / side);
    setActiveIndex(Math.min(games.length - 1, Math.max(0, index)));
  };

  return (
    <View>
      <FlatList
        ref={listRef}
        data={games}
        keyExtractor={(game) => game.id}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={handleScroll}
        getItemLayout={(_, index) => ({ length: side, offset: side * index, index })}
        style={{ width: side, height: side }}
        renderItem={({ item }) => (
          <GameShowcaseCard
            name={item.name}
            accessibilityHint={playHint(item.description)}
            image={item.image}
            background={item.background}
            size={side}
            characterScale={item.showcaseScale}
            onPress={() => onGamePress(item)}
          />
        )}
      />
      {/*
        Os 3 retângulos ficam um sobre o outro (margem negativa) e só o do jogo em exibição aparece:
        a altura é a do texto mais longo, então os ícones não pulam ao trocar de jogo. Os escondidos
        ficam fora do leitor de tela.
      */}
      <View style={[styles.panels, { marginTop: scale(PANEL_TOP) }]}>
        {games.map((game, index) => {
          const active = index === activeIndex;
          return (
            <View
              key={game.id}
              accessibilityElementsHidden={!active}
              importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
              style={[
                { width: side, marginLeft: index === 0 ? 0 : -side },
                !active && styles.hidden,
              ]}>
              <GameInfoPanel name={game.name} description={game.description} style={styles.panel} />
            </View>
          );
        })}
      </View>
      <View style={[styles.icons, { gap: iconsGap, marginTop: scale(ICONS_TOP) }]}>
        {/* Sempre 3 jogos: um .map simples basta */}
        {games.map((game, index) => (
          <GameIconButton
            key={game.id}
            label={iconLabel(game.name)}
            image={game.image}
            background={game.background}
            size={iconSize}
            selected={index === activeIndex}
            onPress={() => listRef.current?.scrollToIndex({ index, animated: true })}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panels: {
    flexDirection: 'row',
  },
  // Estica até a altura do texto mais longo
  panel: {
    flex: 1,
  },
  hidden: {
    opacity: 0,
  },
  icons: {
    flexDirection: 'row',
  },
});
