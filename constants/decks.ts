import type { IconName } from '@/constants/helpContent';
import type { Difficulty } from '@/constants/study';

/**
 * Um deck de flashcards do usuário. Não tem disciplina nem conteúdo: quem tem são os cards, e um
 * deck pode ter cards de várias disciplinas.
 */
export type Deck = {
  id: string;
  title: string;
  description: string;
  /** Quantidade de cards do deck */
  cardsCount: number;
};

/** Um flashcard de um deck. Não tem título: onde aparece o "nome" do card, aparece a frente. */
export type DeckCard = {
  id: string;
  deckId: string;
  /** Frente do card na revisão: uma pergunta curta */
  front: string;
  /** Verso do card na revisão: a resposta */
  back: string;
  /** Disciplina e conteúdo do card (ids do catálogo de disciplinas e conteúdos do back) */
  disciplineId: string;
  contentId: string;
  /**
   * Última dificuldade marcada numa revisão: define quantas vezes o card aparece nas próximas
   * revisões do deck. Sem ela, o card ainda não foi marcado.
   */
  difficulty?: Difficulty;
};

/** Disciplina que pode ser escolhida ao cadastrar um card (ex.: "História") */
export type Discipline = {
  id: string;
  name: string;
};

/** Conteúdo de uma disciplina (ex.: "Guerra Fria", de História) */
export type DisciplineContent = {
  id: string;
  disciplineId: string;
  name: string;
};

/** Card cadastrado no Novo Flashcard e vinculado ao deck em criação */
export type LinkedCard = {
  id: string;
  discipline: Discipline;
  content: DisciplineContent;
  front: string;
  back: string;
};

/** Rótulo "Disciplina - Conteúdo" de um card (em Cards do Deck e nos cards vinculados) */
export function subjectLabel(disciplineName: string, contentName: string): string {
  return `${disciplineName} - ${contentName}`;
}

/** Rótulo "Disciplina - Conteúdo" mostrado em cada card vinculado */
export function linkedCardLabel(card: LinkedCard): string {
  return subjectLabel(card.discipline.name, card.content.name);
}

/**
 * Opção "todos os conteúdos" do estudo por disciplina (decks e provas): o conteúdo é opcional, e
 * ela desfaz a escolha de um conteúdo
 */
export const ALL_CONTENTS_ID = 'todos';

/** Textos da tela Meus Decks (o título é exibido em caixa alta pelo componente) */
export const DECKS_CONTENT = {
  title: 'Meus Decks',
  createLabel: 'Criar Novo Deck',
  studyLabel: 'Estudar por Disciplina',
  emptyMessage: 'Nenhum Deck Encontrado',
};

/** Palavra da quantidade de cards, no singular e no plural (exibida em caixa alta) */
export const CARDS_COUNT_LABELS = { one: 'Card', other: 'Cards' };

/** Textos da tela de cards de um deck */
export const DECK_CARDS_CONTENT = {
  studyLabel: 'Estudar Agora',
  addLabel: 'Adicionar Card',
  notFoundMessage: 'Deck Não Encontrado',
};

/**
 * Limites de caracteres (RN-036), os mesmos que o back confere: o campo não deixa digitar além.
 * O nome do deck não tem limite e pode repetir (dois decks com o mesmo nome são decks diferentes).
 */
export const DECK_DESCRIPTION_MAX_LENGTH = 120;
export const CARD_SIDE_MAX_LENGTH = 70;

/** Textos da tela de cadastro de deck (o título é exibido em caixa alta pelo componente) */
export const DECK_FORM_CONTENT = {
  title: 'Cadastro de Deck',
  addCardLabel: 'Cadastrar Novo Card +',
  nameLabel: 'Nome do Deck',
  namePlaceholder: 'Digite o Nome do Deck',
  nameRequired: 'Informe o Nome do Deck.',
  descriptionLabel: 'Descrição do Deck',
  descriptionPlaceholder: 'Descreva o Conteúdo do Deck',
  linkedCardsLabel: 'Cards Vinculados',
  linkedCardsEmpty: 'Nenhum Card Foi Cadastrado Ainda...',
  /** Botões que aparecem depois do primeiro card vinculado */
  saveLabel: 'Salvar',
  cancelLabel: 'Cancelar',
};

/** Modal de confirmação ao cancelar o cadastro de deck: sem texto em destaque */
export const CANCEL_DECK_CONFIRM_CONTENT = {
  title: 'Tem Certeza que Deseja Cancelar o Cadastro Desse Deck?',
  confirmLabel: 'Sim',
  cancelLabel: 'Não',
};

export type DeckFormContent = typeof DECK_FORM_CONTENT;

/**
 * Textos do Editar Deck (RN-380): os mesmos campos do cadastro, já preenchidos. Os cards não são
 * editados aqui: cada um tem a própria caneta em Cards do Deck.
 */
export const EDIT_DECK_CONTENT = {
  title: 'Editar Deck',
  nameLabel: DECK_FORM_CONTENT.nameLabel,
  namePlaceholder: DECK_FORM_CONTENT.namePlaceholder,
  nameRequired: DECK_FORM_CONTENT.nameRequired,
  descriptionLabel: DECK_FORM_CONTENT.descriptionLabel,
  descriptionPlaceholder: DECK_FORM_CONTENT.descriptionPlaceholder,
  saveLabel: DECK_FORM_CONTENT.saveLabel,
  cancelLabel: DECK_FORM_CONTENT.cancelLabel,
  notFoundMessage: 'Deck Não Encontrado',
};

/** Modal ao sair do Editar Deck com alteração não salva */
export const DISCARD_DECK_EDIT_CONFIRM_CONTENT = {
  title: 'Tem Certeza que Deseja Sair sem Salvar as Alterações Desse Deck?',
  confirmLabel: 'Sim',
  cancelLabel: 'Não',
};

/** Modal da lixeira do cabeçalho de Cards do Deck (RN-381): o destaque é o nome do deck */
export const DELETE_DECK_CONFIRM_CONTENT = {
  title: 'Tem Certeza que Deseja Excluir o Deck:',
  description:
    'Todos os cards deste deck também serão excluídos. Essa ação não pode ser desfeita.',
  confirmLabel: 'Excluir',
  cancelLabel: 'Cancelar',
};

/** Toast mostrado no cadastro de deck depois de salvar um card */
export const LINKED_CARD_TOAST = 'Card Vinculado com Sucesso!';

/** Textos da tela Novo Flashcard (o título é exibido em caixa alta pelo componente) */
export const FLASHCARD_FORM_CONTENT = {
  title: 'Novo Flashcard',
  disciplineLabel: 'Disciplina',
  disciplinePlaceholder: 'Pesquise ou Crie uma Disciplina',
  disciplineRequired: 'Informe a Disciplina.',
  /** Ação da lista quando nenhuma disciplina corresponde ao texto digitado */
  createDiscipline: (text: string) => `Criar Disciplina "${text}"`,
  contentLabel: 'Conteúdo',
  contentPlaceholder: 'Pesquise ou Crie um Conteúdo',
  /** Placeholder do conteúdo enquanto nenhuma disciplina foi escolhida */
  contentDisabledPlaceholder: 'Escolha uma Disciplina Primeiro',
  contentRequired: 'Informe o Conteúdo.',
  createContent: (text: string) => `Criar Conteúdo "${text}"`,
  /** Lista aberta sem opções e sem texto digitado (disciplina sem conteúdos) */
  noOptions: 'Nenhum Item Cadastrado. Digite para Criar.',
  frontLabel: 'Frente do Card',
  frontPlaceholder: 'Digite a Pergunta da Frente do Card',
  frontRequired: 'Informe a Frente do Card.',
  // "backSide" para não confundir com o rótulo do botão voltar (BACK_LABEL)
  backSideLabel: 'Verso do Card',
  backSidePlaceholder: 'Digite a Resposta do Verso do Card',
  backSideRequired: 'Informe o Verso do Card.',
  saveLabel: 'Salvar',
  cancelLabel: 'Cancelar',
};

export type FlashcardFormContent = typeof FLASHCARD_FORM_CONTENT;

/**
 * Textos da tela Editar Flashcard: os mesmos campos e botões do Novo Flashcard, com outro título
 * e a mensagem de card inexistente
 */
export const EDIT_FLASHCARD_CONTENT = {
  ...FLASHCARD_FORM_CONTENT,
  title: 'Editar Flashcard',
  notFoundMessage: 'Card Não Encontrado',
};

/**
 * Textos da tela Visualizar Card: os mesmos rótulos do formulário, o título Card "nome do card", os
 * botões Editar e Excluir e a mensagem de card inexistente do Editar Flashcard
 */
export const VIEW_FLASHCARD_CONTENT = {
  title: (name: string) => `Card "${name}"`,
  disciplineLabel: FLASHCARD_FORM_CONTENT.disciplineLabel,
  contentLabel: FLASHCARD_FORM_CONTENT.contentLabel,
  frontLabel: FLASHCARD_FORM_CONTENT.frontLabel,
  backSideLabel: FLASHCARD_FORM_CONTENT.backSideLabel,
  editLabel: 'Editar',
  deleteLabel: 'Excluir',
  notFoundMessage: EDIT_FLASHCARD_CONTENT.notFoundMessage,
  /** Ícone decorativo do canto do cabeçalho, que indica que a tela é só de visualização */
  viewIcon: 'eye-outline' as IconName,
};

export type ViewFlashcardContent = typeof VIEW_FLASHCARD_CONTENT;

/** Modal de confirmação ao cancelar (ou voltar de) o Novo Flashcard: sem texto em destaque */
export const CANCEL_CARD_CONFIRM_CONTENT = {
  title: 'Tem Certeza que Deseja Cancelar a Criação Desse Card?',
  confirmLabel: 'Sim',
  cancelLabel: 'Não',
};

/**
 * Modal de confirmação ao sair do Editar Flashcard (seta, voltar do Android ou "Cancelar") com
 * alteração não salva: sem texto em destaque
 */
export const DISCARD_CARD_EDIT_CONFIRM_CONTENT = {
  title: 'Tem Certeza que Deseja Sair sem Salvar as Alterações Desse Card?',
  confirmLabel: 'Sim',
  cancelLabel: 'Não',
};

/**
 * Modal de confirmação ao tocar na lixeira de um card ou no "Excluir" do Visualizar Card (o
 * destaque é a frente do card)
 */
export const DELETE_CARD_CONFIRM_CONTENT = {
  title: 'Tem Certeza que Deseja Excluir o Card:',
  confirmLabel: 'Sim',
  cancelLabel: 'Não',
};

export type CardActionKey = 'edit' | 'delete' | 'view';

// TODO (dívida): o nome fala em deck/card, mas também são os botões das questões
// (QUESTION_ACTIONS); renomear para um nome neutro num ajuste à parte, sem mudar o comportamento.
export type CardAction = {
  key: CardActionKey;
  icon: IconName;
  /** Rótulo de acessibilidade do botão */
  label: string;
};

/**
 * Botões circulares do cabeçalho de Cards do Deck, só para o dono (RN-386): editar e excluir o
 * deck inteiro, iguais aos de cada card
 */
export const DECK_TITLE_ACTIONS: CardAction[] = [
  { key: 'edit', icon: 'pencil', label: 'Editar Deck' },
  { key: 'delete', icon: 'trash-can-outline', label: 'Excluir Deck' },
];

/** Botões circulares de cada card, na ordem do mockup */
export const CARD_ACTIONS: CardAction[] = [
  { key: 'edit', icon: 'pencil', label: 'Editar Card' },
  { key: 'delete', icon: 'trash-can-outline', label: 'Excluir Card' },
  { key: 'view', icon: 'eye-outline', label: 'Visualizar Card' },
];
