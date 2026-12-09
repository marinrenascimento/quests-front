/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

/**
 * Paleta do Quests, extraída do mockup das telas de login/cadastro.
 * As telas de autenticação usam sempre esta paleta (o mockup só tem versão clara).
 */
export const Palette = {
  white: '#FFFFFF',
  /** Verde escuro dos títulos */
  title: '#0D4535',
  /** Verde escuro dos botões (início e fim do degradê do PrimaryButton) */
  primaryGradient: ['#1A5546', '#0F4235'] as const,
  primaryShadow: '#0B3127',
  /** Texto e borda do SecondaryButton */
  secondaryText: '#154235',
  secondaryBorder: '#3E5F57',
  /** Textos escuros: labels do login e "Lembrar de Mim" */
  text: '#111111',
  /** Labels do cadastro (verde quase preto) */
  labelGreen: '#0F3329',
  /** Campo 'filled' (login) */
  inputFill: '#F1F1F3',
  /** Borda verde-clara do campo 'outlined' (cadastro) */
  inputBorder: '#C3D4CF',
  placeholder: '#B9B9BC',
  /** Link "Esqueceu sua senha?" */
  link: '#DD8A3E',
  /** Checkbox */
  checkbox: '#FFBC00',
  checkmark: '#1A1A1A',
  error: '#D32F2F',
  /** Fundo verde-sálvia do TopBar */
  sage: '#A4C8AD',
  /** Verde escuro do TopBar: abas inativas, divisores, pílula e silhueta do avatar.
   * Também nos slots e no título "ACESSOS RECENTES" da Home (#0F3730 no mockup). */
  forest: '#123A32',
  /** Cinza dos avatares e fundos ainda não liberados pelo nível (Perfil, RN-335) */
  locked: '#9A9A9A',
  /** Cinza claro do fundo da Home */
  homeBackground: '#EEEDE9',
  /**
   * Esmaecimento do cenário inferior da Home: do cinza opaco (topo) ao mesmo cinza
   * com alfa 0 (base). rgba em vez de 'transparent' para não puxar para o cinza no iOS.
   */
  homeBackgroundFade: [
    '#EEEDE9',
    '#EEEDE9',
    'rgba(238, 237, 233, 0.55)',
    'rgba(238, 237, 233, 0)',
  ] as const,
  /** Fundos dos botões do menu da Home */
  menuBlue: '#1673C7',
  menuGreen: '#218045',
  menuPurple: '#7347AC',
  menuRed: '#9F2E2E',
  /** Texto amarelo dos botões do menu, com contorno escuro */
  menuText: '#FCE02A',
  menuTextOutline: '#0B0A05',
  menuTextShadow: 'rgba(0, 0, 0, 0.35)',
  /** Sombra suave abaixo dos botões do menu */
  menuButtonShadow: 'rgba(0, 0, 0, 0.35)',
  /**
   * Rank: o fundo é o mesmo cinza da Home (homeBackground); linhas da lista e coluna do 1º
   * lugar em `forest`; colunas laterais do pódio e círculos dos avatares em `sage`.
   * O cartão do usuário é um sálvia um pouco mais claro (#B4D0BA no mockup).
   */
  rankCard: '#B4D0BA',
  /**
   * Help/Estudos: botões em `forest`, cartões em `rankCard` e textos em `forest`.
   * Sombra leve abaixo dos botões e cartões.
   */
  cardShadow: 'rgba(0, 0, 0, 0.18)',
  /** Botões circulares dos cards de um deck (editar, excluir, ver): verde escuro acinzentado */
  cardAction: '#2C3D34',
  /**
   * Revisão de um deck: ícones das dificuldades não selecionadas, um sálvia pálido (a
   * selecionada fica em `forest`). O card grande usa `rankCard` e o fundo, `homeBackground`.
   */
  difficultyIdle: '#B9D4C0',
  /**
   * Modal de confirmação: caixa em `white`, sem fundo escurecido atrás. Para destacá-la do
   * cinza e do sálvia, duas sombras: uma larga e suave e outra curta, mais marcada na borda.
   */
  modalShadowWide: 'rgba(0, 0, 0, 0.22)',
  modalShadowNear: 'rgba(0, 0, 0, 0.14)',
  /**
   * Realização de prova: cabeçalho fixo num verde-menta claro; alternativas num quase branco
   * esverdeado; o amarelo do círculo da alternativa escolhida e do anel da questão atual; e o
   * rótulo "Disciplina · Conteúdo", num verde acinzentado mais suave que o texto. O resto usa
   * `forest`, `rankCard` (cards e barra inferior), `homeBackground` e `white`.
   */
  examHeader: '#DEF0E1',
  examOption: '#EAF7F0',
  examYellow: '#F5C732',
  examSubjectLabel: '#3E5B48',
  /** Bolinhas do marcador de texto (mais saturadas) e o destaque atrás das palavras marcadas */
  markerBlue: '#3380BA',
  markerYellow: '#F4EA4C',
  markerRed: '#DB4F4A',
  highlightBlue: '#88C2DE',
  highlightYellow: '#F4E760',
  /** Não aparece no mockup: um vermelho suave, na mesma intensidade do amarelo e do azul */
  highlightRed: '#F4A6A0',
  /**
   * Jogos (sem mockup): vidas cheias e perdidas; resposta errada; e o fundo da equação em cima do
   * monstro, escuro o bastante para o texto branco se destacar da floresta. As respostas usam
   * `forest` e `examYellow`.
   */
  gameLife: '#E5484D',
  gameLifeLost: 'rgba(255, 255, 255, 0.45)',
  gameAnswerWrong: '#9F2E2E',
  /** Resposta certa, no Goblin Ortográfico (o mesmo verde do botão Jogos da Home) */
  gameAnswerRight: '#218045',
  gameEquationBackground: 'rgba(11, 26, 23, 0.85)',
  /** Resultado da prova entregue: acertos (verde), erros (vermelho) e em branco (cinza) */
  examResultCorrect: '#218045',
  examResultWrong: '#9F2E2E',
  examResultBlank: '#7A7A7A',
};

/**
 * Famílias carregadas em app/_layout.tsx (@expo-google-fonts).
 * Mockups: títulos e campos em Poppins; labels, botões e link em Inter; TopBar em Roboto;
 * botões do menu da Home em Lilita One (fonte pesada estilo jogo, parecida com o logo).
 * Nomes e pontuações do Rank em Press Start 2P (fonte pixel larga e monoespaçada).
 * Help/Estudos: títulos em Press Start 2P e textos corridos em Inter (a sem serifa do login).
 */
export const FontFamily = {
  title: 'Poppins_800ExtraBold',
  input: 'Poppins_400Regular',
  label: 'Inter_700Bold',
  button: 'Inter_700Bold',
  buttonSecondary: 'Inter_600SemiBold',
  link: 'Inter_500Medium',
  topBarTab: 'Roboto_700Bold',
  topBarCoins: 'Roboto_500Medium',
  topBarName: 'Roboto_400Regular',
  homeCaption: 'Poppins_800ExtraBold',
  menuButton: 'LilitaOne_400Regular',
  pixel: 'PressStart2P_400Regular',
  body: 'Inter_400Regular',
  buttonCompact: 'Inter_600SemiBold',
  /** Valores grandes dos cartões de resumo dos Relatórios ("15.0H", "78%") */
  statValue: 'Inter_700Bold',
  /** Botões de ação de Meus Decks ("Criar Novo Deck"): peso médio */
  buttonMedium: 'Inter_500Medium',
  /** Texto da frente do card na revisão: a sem serifa do login em negrito */
  bodyBold: 'Inter_700Bold',
  /** Rótulo e dificuldade do card de uma questão: a sem serifa em peso médio */
  bodyMedium: 'Inter_500Medium',
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
