import { View } from 'react-native';

import { InfoCard } from '@/components/molecules/InfoCard';
import { SubjectRow } from '@/components/molecules/SubjectRow';
import { REPORT_CONTENT, SUBJECT_TOOLTIP_DURATION_MS, SubjectScore } from '@/constants/reports';
import { useAutoHide } from '@/hooks/useAutoHide';
import { HELP_MOCKUP_WIDTH, useMockupScale } from '@/hooks/useMockupScale';
import { formatThousands } from '@/utils/formatNumber';

type Props = {
  title: string;
  subjects: SubjectScore[];
};

/** Vão entre as linhas, em px do mockup (Relatórios convertido para a escala da Help) */
const ROW_GAP = 17;

/**
 * Cartão de desempenho por matéria: uma linha com nome e barra para cada matéria. Tocar numa barra
 * mostra as acertadas sobre o total ("12/23 acertadas") por 5 segundos (RN-194): tocar de novo na
 * mesma barra recomeça o tempo, e tocar em outra troca o balão.
 */
export function SubjectPerformanceCard({ title, subjects }: Props) {
  const { scale } = useMockupScale(HELP_MOCKUP_WIDTH);
  const tooltip = useAutoHide<string>(SUBJECT_TOOLTIP_DURATION_MS);

  return (
    <InfoCard title={title} titleSize="small">
      {/* Poucas matérias fixas dentro do ScrollView da tela: um .map simples basta */}
      <View style={{ gap: scale(ROW_GAP) }}>
        {subjects.map((item) => {
          const text = REPORT_CONTENT.subjectTooltip(
            formatThousands(item.correct),
            formatThousands(item.total),
          );
          return (
            <SubjectRow
              key={item.id}
              subject={item.subject}
              correct={item.correct}
              total={item.total}
              tooltip={tooltip.active === item.id ? text : undefined}
              accessibilityLabel={`${item.subject}: ${text}`}
              onPress={() => tooltip.show(item.id)}
            />
          );
        })}
      </View>
    </InfoCard>
  );
}
