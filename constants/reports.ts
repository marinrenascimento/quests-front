import type { IconName } from '@/constants/helpContent';

export type ReportPeriod = 'semanal' | 'mensal';

/** Cartão do resumo: ícone, valor já formatado (ex.: "15.0H") e rótulo */
export type ReportSummaryItem = {
  id: string;
  icon: IconName;
  value: string;
  label: string;
};

/** Ponto de gráfico: rótulo (ex.: dia da semana) e valor numérico */
export type ChartPoint = {
  id: string;
  label: string;
  value: number;
};

/** Desempenho em uma matéria: acertadas, respondidas e a taxa de acerto, de 0 a 100 */
export type SubjectScore = {
  id: string;
  subject: string;
  correct: number;
  /** Questões respondidas na matéria (as em branco não contam, RN-190) */
  total: number;
  percent: number;
};

/** Total de horas de um período (ex.: "Este mês") */
export type HoursTotal = {
  id: string;
  label: string;
  hours: number;
};

type ReportBase = {
  /** Título do cabeçalho (exibido em caixa alta) */
  title: string;
  summary: ReportSummaryItem[];
  subjectsTitle: string;
  subjects: SubjectScore[];
};

export type WeeklyReport = ReportBase & {
  period: 'semanal';
  dailyHoursTitle: string;
  dailyHours: ChartPoint[];
};

export type MonthlyReport = ReportBase & {
  period: 'mensal';
  hoursComparisonTitle: string;
  hoursComparison: HoursTotal[];
};

export type Report = WeeklyReport | MonthlyReport;

/** Ícone do botão que alterna o período (três linhas decrescentes) */
export const REPORT_FILTER_ICON: IconName = 'filter-variant';

/** Rótulo de acessibilidade do botão de filtro: descreve a troca a partir do período atual */
export const REPORT_TOGGLE_LABELS: Record<ReportPeriod, string> = {
  semanal: 'Mostrar Relatório Mensal',
  mensal: 'Mostrar Relatório Semanal',
};

/** Textos fixos de cada relatório (os valores vêm do back) */
export const REPORT_CONTENT = {
  semanal: {
    title: 'Relatório Semanal',
    hoursLabel: 'Horas Esta Semana',
    chartTitle: 'Horas de Estudo - Semana',
    subjectsTitle: 'Desempenho por Matéria',
  },
  mensal: {
    title: 'Relatório Mensal',
    hoursLabel: 'Horas Este Mês',
    chartTitle: 'Horas de Estudo',
    subjectsTitle: 'Desempenho por Matéria Neste Mês',
  },
  correctLabel: 'Questões Acertadas',
  accuracyLabel: 'Taxa de Acerto',
  streakLabel: 'Sequência de Dias',
  /** Sequência de dias, exibida em caixa alta (ex.: "5 DIAS") */
  streakValue: (days: number) => `${days} ${days === 1 ? 'DIA' : 'DIAS'}`,
  /** Balão da barra de uma matéria (RN-194). Sem questões feitas: "0/0 acertadas". */
  subjectTooltip: (correct: string, total: string) => `${correct}/${total} acertadas`,
};

/** Tempo do balão da barra na tela, em ms (RN-194) */
export const SUBJECT_TOOLTIP_DURATION_MS = 5000;
