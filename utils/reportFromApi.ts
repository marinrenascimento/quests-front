import { REPORT_CONTENT, Report, ReportSummaryItem } from '@/constants/reports';
import type { ChartPoint, HoursTotal, ReportPeriod, SubjectScore } from '@/constants/reports';
import { formatThousands } from '@/utils/formatNumber';

/** Relatório como o back devolve (GET /reports?period=), com os números já calculados */
export type ApiReport = {
  period: ReportPeriod;
  hours: number;
  correctQuestions: number;
  answeredQuestions: number;
  accuracyPercent: number;
  streakDays: number;
  subjects: SubjectScore[];
  dailyHours?: ChartPoint[];
  hoursComparison?: HoursTotal[];
};

/** Monta o relatório da tela (textos, ícones e valores formatados) com os números do back */
export function reportFromApi(api: ApiReport): Report {
  const texts = REPORT_CONTENT[api.period];
  const summary: ReportSummaryItem[] = [
    { id: 'horas', icon: 'clock-outline', value: `${api.hours.toFixed(1)}H`, label: texts.hoursLabel },
    {
      id: 'questoes',
      icon: 'crosshairs-gps',
      value: formatThousands(api.correctQuestions),
      label: REPORT_CONTENT.correctLabel,
    },
    {
      id: 'acerto',
      icon: 'trending-up',
      value: `${api.accuracyPercent}%`,
      label: REPORT_CONTENT.accuracyLabel,
    },
    {
      id: 'sequencia',
      icon: 'chart-bar',
      value: REPORT_CONTENT.streakValue(api.streakDays),
      label: REPORT_CONTENT.streakLabel,
    },
  ];
  const base = {
    title: texts.title,
    summary,
    subjectsTitle: texts.subjectsTitle,
    subjects: api.subjects,
  };
  return api.period === 'semanal'
    ? { ...base, period: 'semanal', dailyHoursTitle: texts.chartTitle, dailyHours: api.dailyHours ?? [] }
    : {
        ...base,
        period: 'mensal',
        hoursComparisonTitle: texts.chartTitle,
        hoursComparison: api.hoursComparison ?? [],
      };
}
