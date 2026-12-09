import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo } from 'react';

import { Podium } from '@/components/organisms/Podium';
import { RankingList } from '@/components/organisms/RankingList';
import { RankLayout } from '@/components/organisms/RankLayout';
import { TopBar } from '@/components/organisms/TopBar';
import { UserRankCard } from '@/components/organisms/UserRankCard';
import { RankingEntry } from '@/constants/ranking';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useTopBarNavigation } from '@/hooks/useTopBarNavigation';
import { useUser } from '@/hooks/useUser';

/**
 * Rank do back: os primeiros colocados (pódio e lista) e a posição do usuário logado. O admin não
 * entra no Rank: não aparece na lista, não conta nas posições e, logado, recebe `me` nulo.
 */
type RankingResponse = { items: RankingEntry[]; me: RankingEntry | null };

const toEntry = ({
  id,
  position,
  name,
  points,
  avatarId,
  backgroundId,
}: RankingEntry): RankingEntry => ({ id, position, name, points, avatarId, backgroundId });

export default function RankScreen() {
  const handleTabPress = useTopBarNavigation();
  const user = useUser();
  const ranking = useApiQuery<RankingResponse>('/ranking');
  // A aba continua montada: a cada volta, busca de novo (os pontos mudam com o estudo e os jogos)
  const { reload } = ranking;
  useFocusEffect(useCallback(() => reload(), [reload]));
  // Pódio e lista vêm da mesma lista (os 3 primeiros são o pódio)
  const entries = useMemo(() => ranking.data?.items.map(toEntry) ?? [], [ranking.data]);

  const topBar = <TopBar activeTab="rank" onTabPress={handleTabPress} />;

  // Rank ainda chegando (ou a busca falhou e o aviso de erro apareceu): só o TopBar, para a tela
  // não ficar em branco e dar para trocar de aba
  if (!ranking.data) {
    return <RankLayout topBar={topBar} renderPodium={() => null} renderList={() => null} />;
  }
  const { me } = ranking.data;

  return (
    <RankLayout
      topBar={topBar}
      renderPodium={(unit) => <Podium entries={entries} unit={unit} />}
      renderList={(unit) => <RankingList entries={entries} unit={unit} />}
      // Sempre embaixo da lista, mesmo entre os 4 primeiros; o admin não tem cartão
      renderUserCard={
        me
          ? (unit) => (
              // Posição do back (contada entre todos, mesmo fora dos 20); o resto vem do usuário
              // logado, que muda na hora quando ele troca o avatar ou ganha moedas
              <UserRankCard
                entry={{
                  id: me.id,
                  position: me.position,
                  name: user.name,
                  points: user.coins,
                  avatarId: user.avatarId,
                  backgroundId: user.backgroundId ?? null,
                }}
                unit={unit}
              />
            )
          : undefined
      }
    />
  );
}
