import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { ReportsTemplate } from '@/components/templates/ReportsTemplate';
import { BACK_LABEL } from '@/constants/helpContent';
import { REPORT_FILTER_ICON, REPORT_TOGGLE_LABELS, ReportPeriod } from '@/constants/reports';
import { useApiQuery } from '@/hooks/useApiQuery';
import { ApiReport, reportFromApi } from '@/utils/reportFromApi';

export default function RelatoriosScreen() {
  const [period, setPeriod] = useState<ReportPeriod>('semanal');
  // Muda a cada saída da tela: remonta o conteúdo (rolagem volta ao topo)
  const [visit, setVisit] = useState(0);
  // Os números vêm do back, calculados no período escolhido (RN-192)
  const { data, reload } = useApiQuery<ApiReport>(`/reports?period=${period}`);
  const report = useMemo(() => (data ? reportFromApi(data) : null), [data]);

  // A aba continua montada ao sair: ao perder o foco, volta para o semanal
  // e, ao voltar, busca de novo (o estudo feito em outras abas muda os números)
  useFocusEffect(
    useCallback(() => {
      reload();
      return () => {
        setPeriod('semanal');
        setVisit((count) => count + 1);
      };
    }, [reload]),
  );

  // Primeira carga: nada na tela por um instante. Ao trocar o período, o anterior fica na tela
  // até o novo chegar, sem piscar
  if (!report) {
    return null;
  }

  return (
    <ReportsTemplate
      key={visit}
      report={report}
      backLabel={BACK_LABEL}
      filterIcon={REPORT_FILTER_ICON}
      filterLabel={REPORT_TOGGLE_LABELS[period]}
      onTogglePeriod={() => setPeriod((current) => (current === 'semanal' ? 'mensal' : 'semanal'))}
    />
  );
}
