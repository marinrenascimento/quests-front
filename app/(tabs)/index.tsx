import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';

import { RecentAccessGrid, RecentAccessItem } from '@/components/molecules/RecentAccessGrid';
import { HomeBanner } from '@/components/organisms/HomeBanner';
import { HomeLayout } from '@/components/organisms/HomeLayout';
import { HomeMenu, HomeMenuKey } from '@/components/organisms/HomeMenu';
import { TopBar } from '@/components/organisms/TopBar';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useTopBarNavigation } from '@/hooks/useTopBarNavigation';

/** Um deck ou uma prova estudados recentemente, como o back devolve (GET /me/recent) */
type RecentAccess = { type: 'deck' | 'exam'; id: string; name: string };

export default function HomeScreen() {
  const router = useRouter();
  const handleTabPress = useTopBarNavigation();
  // Os 2 últimos decks ou provas estudados (RN-112, RN-117). A aba continua montada: a cada volta,
  // busca de novo (estudar um deck ou fazer uma prova muda a lista)
  const recent = useApiQuery<{ items: RecentAccess[] }>('/me/recent');
  const { reload } = recent;
  useFocusEffect(useCallback(() => reload(), [reload]));
  const recentItems = useMemo(
    () => recent.data?.items.map((item) => ({ id: item.id, label: item.name })) ?? [],
    [recent.data],
  );

  // O toque abre o deck (Cards do Deck) ou a prova (Questões da Prova)
  const handleRecentPress = (item: RecentAccessItem) => {
    const access = recent.data?.items.find((entry) => entry.id === item.id);
    if (access?.type === 'deck') {
      router.navigate({ pathname: '/(tabs)/decks/[deckId]', params: { deckId: access.id } });
    } else if (access?.type === 'exam') {
      router.navigate({ pathname: '/(tabs)/provas/[provaId]', params: { provaId: access.id } });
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
