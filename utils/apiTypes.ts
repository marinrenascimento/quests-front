import type { Deck, DeckCard } from '@/constants/decks';
import type { Exam, Question, QuestionDifficulty, QuestionValues } from '@/constants/exams';
import type { Difficulty } from '@/constants/study';

// Formato dos dados como o back devolve, e as conversões para os tipos do front. O back usa as
// dificuldades em maiúsculas (FACIL, MEDIO...); o front, em minúsculas (facil, medio...).

type Named = { id: string; name: string };

export type ApiDeck = Deck;

export type ApiCard = {
  id: string;
  deckId: string;
  front: string;
  back: string;
  difficulty: string | null;
  subject: Named;
  topic: Named;
};

export type ApiExam = {
  id: string;
  title: string;
  origin: Exam['origin'];
  entranceExam?: Exam['entranceExam'];
  questionsCount: number;
};

/** Questão na lista de Questões da Prova: sem enunciado nem alternativas */
export type ApiQuestionSummary = {
  id: string;
  title: string;
  difficulty: string;
  subject: Named;
  topic: Named;
};

/** Questão completa, com o gabarito (Visualizar e Editar) */
export type ApiQuestion = ApiQuestionSummary & {
  statement: string;
  alternatives: { id: string; text: string; isCorrect: boolean }[];
};

/** Questão da realização da prova: sem o gabarito */
export type ApiAttemptQuestion = ApiQuestionSummary & {
  statement: string;
  alternatives: { id: string; text: string }[];
};

export type ApiAttempt = {
  attemptId: string;
  examId: string | null;
  title: string;
  questions: ApiAttemptQuestion[];
};

/** Resposta das ações que dão moedas: o total atualizado do usuário */
export type ApiCoins = { coins: number };

export const toApiDifficulty = (value: string) => value.toUpperCase();

export function toDifficulty(value: string | null): Difficulty | undefined {
  return value ? (value.toLowerCase() as Difficulty) : undefined;
}

export const toQuestionDifficulty = (value: string) => value.toLowerCase() as QuestionDifficulty;

export function toDeckCard(card: ApiCard): DeckCard {
  return {
    id: card.id,
    deckId: card.deckId,
    front: card.front,
    back: card.back,
    disciplineId: card.subject.id,
    contentId: card.topic.id,
    difficulty: toDifficulty(card.difficulty),
  };
}

/** Questão da lista: enunciado e alternativas só vêm ao abrir a questão (toQuestion) */
export function toQuestionSummary(examId: string, question: ApiQuestionSummary): Question {
  return {
    id: question.id,
    examId,
    title: question.title,
    statement: '',
    disciplineId: question.subject.id,
    contentId: question.topic.id,
    difficulty: toQuestionDifficulty(question.difficulty),
    alternatives: [],
  };
}

export function toQuestion(examId: string, question: ApiQuestion): Question {
  return {
    ...toQuestionSummary(examId, question),
    statement: question.statement,
    alternatives: question.alternatives.map((alternative) => ({
      id: alternative.id,
      text: alternative.text,
      correct: alternative.isCorrect,
    })),
  };
}

/** Questão da realização: o gabarito não vem, então nenhuma alternativa fica marcada como certa */
export function toAttemptQuestion(examId: string, question: ApiAttemptQuestion): Question {
  return {
    ...toQuestionSummary(examId, question),
    statement: question.statement,
    alternatives: question.alternatives.map((alternative) => ({
      id: alternative.id,
      text: alternative.text,
      correct: false,
    })),
  };
}

/**
 * Corpo de uma questão para o back. `knownAlternativeIds`: ids que já existem no back (na edição);
 * as alternativas criadas no formulário vão sem id, e o back cria.
 */
export function toApiQuestion(values: QuestionValues, knownAlternativeIds: Set<string> = new Set()) {
  return {
    topicId: values.contentId,
    title: values.title,
    statement: values.statement,
    difficulty: toApiDifficulty(values.difficulty),
    alternatives: values.alternatives.map((alternative) => ({
      ...(knownAlternativeIds.has(alternative.id) && { id: alternative.id }),
      text: alternative.text,
      isCorrect: alternative.correct,
    })),
  };
}
