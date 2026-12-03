import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';

import { HomeBanner } from '@/components/organisms/HomeBanner';
import { HomeLayout } from '@/components/organisms/HomeLayout';
import { HomeMenu, HomeMenuKey } from '@/components/organisms/HomeMenu';
import { RecentAccessGrid, RecentAccessItem } from '@/components/organisms/RecentAccessGrid';
import { TopBar } from '@/components/organisms/TopBar';
import { CARDS_COUNT_LABELS } from '@/constants/decks';
import { QUESTIONS_COUNT_LABELS } from '@/constants/exams';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useTopBarNavigation } from '@/hooks/useTopBarNavigation';
import { formatCount } from '@/utils/formatCount';

/** Um deck ou uma prova respondidos recentemente, como o back devolve (GET /me/recent) */
type RecentAccess = {
  type: 'deck' | 'exam';
  id: string;
  name: string;
  /** Só nos decks */
  description?: string;
  /** Cards do deck ou questões da prova */
  count: number;
};

export default function HomeScreen() {
  const router = useRouter();
  const handleTabPress = useTopBarNavigation();
  // Os 2 últimos decks ou provas respondidos (RN-112, RN-117). A aba continua montada: a cada
  // volta, busca de novo (responder um deck ou entregar uma prova muda a lista)
  const recent = useApiQuery<{ items: RecentAccess[] }>('/me/recent');
  const { reload } = recent;
  useFocusEffect(useCallback(() => reload(), [reload]));
  const recentItems = useMemo(
    () =>
      recent.data?.items.map(
        (item): RecentAccessItem => ({
          type: item.type,
          id: item.id,
          title: item.name,
          description: item.type === 'deck' ? (item.description ?? '') : undefined,
          countLabel: formatCount(
            item.count,
            item.type === 'deck' ? CARDS_COUNT_LABELS : QUESTIONS_COUNT_LABELS,
          ),
        }),
      ) ?? [],
    [recent.data],
  );

  // O toque abre o deck (Cards do Deck) ou a prova (Questões da Prova)
  const handleRecentPress = (item: RecentAccessItem) => {
    if (item.type === 'deck') {
      router.navigate({ pathname: '/(tabs)/decks/[deckId]', params: { deckId: item.id } });
    } else {
      router.navigate({ pathname: '/(tabs)/provas/[provaId]', params: { provaId: item.id } });
    }
  };

  const handleMenuSelect = (key: HomeMenuKey) => {
    switch (key) {
      case 'relatorios':
        router.navigate('/(tabs)/relatorios');
        break;
      case 'decks':
        router.navigate('/(tabs)/decks');
        break;
      case 'questoes':
        router.navigate('/(tabs)/provas');
        break;
      case 'jogos':
        router.navigate('/(tabs)/jogos');
        break;
    }
  };

  return (
    <HomeLayout
      topBar={<TopBar activeTab="home" onTabPress={handleTabPress} />}
      banner={<HomeBanner />}
      sidebar={<RecentAccessGrid items={recentItems} onItemPress={handleRecentPress} />}>
      <HomeMenu onSelect={handleMenuSelect} />
    </HomeLayout>
  );
}
