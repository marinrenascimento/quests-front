import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  DISCIPLINE_STUDY_EXAM_ID,
  DraftQuestion,
  Exam,
  Question,
  QuestionDifficulty,
  questionsSubjects,
  QuestionValues,
} from '@/constants/exams';
import { useErrorNotice } from '@/hooks/useErrorNotice';
import { useUser } from '@/hooks/useUser';
import { ApiError, apiGetAll, apiRequest } from '@/utils/api';
import {
  ApiAttempt,
  ApiExam,
  ApiQuestion,
  ApiQuestionSummary,
  toApiDifficulty,
  toApiQuestion,
  toAttemptQuestion,
  toQuestion,
  toQuestionSummary,
} from '@/utils/apiTypes';

/** Dados de Criar Nova Prova no momento de salvar */
type NewExam = {
  title: string;
  questions: DraftQuestion[];
};

/**
 * Prova temporária do estudo por disciplina: a realização já criada no back com as questões
 * sorteadas (não entra em Minhas Provas)
 */
export type ExamDisciplineStudy = {
  attemptId: string;
  title: string;
  questions: Question[];
};

/** Escolhas de Configurar Prova por Disciplina (já conferidas pelo formulário) */
export type ExamDisciplineStudyChoices = {
  disciplineId: string;
  contentId?: string;
  difficulty?: QuestionDifficulty;
  quantity: number;
};

type ExamsData = {
  /** Minhas Provas, as mais novas primeiro */
  exams: Exam[];
  /** Provas prontas de vestibular (não podem ser alteradas) */
  entranceExams: Exam[];
  /** Qualquer prova pelo id: do usuário, de vestibular ou a do estudo por disciplina */
  getExam: (examId: string) => Exam | undefined;
  /** Questões de uma prova (lista vazia se a prova não existir) */
  getExamQuestions: (examId: string) => Question[];
  /** Todas as questões que o usuário pode sortear: das provas dele e das de vestibular */
  allQuestions: Question[];
  /**
   * Garante o enunciado e as alternativas de uma questão (as de vestibular chegam só com o resumo).
   * Devolve se a questão está completa.
   */
  loadQuestionDetails: (examId: string, questionId: string) => Promise<boolean>;
  /** Cria a prova com as questões no back e devolve a prova criada (null se falhou) */
  createExam: (exam: NewExam) => Promise<Exam | null>;
  /** Troca o nome de uma prova do usuário (RN-382). Devolve se salvou. */
  updateExam: (examId: string, title: string) => Promise<boolean>;
  /**
   * Exclui uma prova do usuário com as questões dela (RN-383). O histórico e os Relatórios não
   * mudam (o back guarda o que já foi realizado). Devolve se excluiu.
   */
  deleteExam: (examId: string) => Promise<boolean>;
  /** Adiciona uma questão no fim de uma prova e pede o toast em Questões da Prova */
  addQuestion: (examId: string, values: QuestionValues) => Promise<boolean>;
  /** Troca os campos de uma questão, mantendo a posição e o id */
  updateQuestion: (examId: string, questionId: string, values: QuestionValues) => Promise<boolean>;
  /**
   * Exclui uma questão. A prova não pode ficar sem questões: com uma questão só, nada é excluído
   * e devolve false.
   */
  deleteQuestion: (examId: string, questionId: string) => Promise<boolean>;
  /** Estudo por disciplina em andamento (null: nenhum estudo configurado) */
  disciplineStudy: ExamDisciplineStudy | null;
  /** Sorteia as questões no back e cria a realização (RN-251). Devolve se deu certo. */
  startDisciplineStudy: (choices: ExamDisciplineStudyChoices) => Promise<boolean>;
  /** Prova cujo Questões da Prova deve mostrar o toast "Questão Adicionada com Sucesso!" */
  questionAddedToastExamId: string | null;
  hideQuestionAddedToast: () => void;
};

const ExamsContext = createContext<ExamsData | null>(null);

/** Lista vazia estável (prova inexistente) */
const NO_QUESTIONS: Question[] = [];

/** Prova com a quantidade, as disciplinas e os conteúdos derivados das questões */
function toExam(record: Pick<Exam, 'id' | 'title' | 'origin' | 'entranceExam'>, questions: Question[]): Exam {
  return {
    id: record.id,
    title: record.title,
    origin: record.origin,
    ...(record.entranceExam && { entranceExam: record.entranceExam }),
    questionsCount: questions.length,
    ...questionsSubjects(questions),
  };
}

type Props = {
  children: ReactNode;
};

/**
 * Fonte única das provas e questões lidas por Minhas Provas, Vestibulares, Questões da Prova, as
 * telas de questão e o estudo por disciplina: carrega do back, ao abrir a pilha de Minhas Provas
 * (app/(tabs)/provas/_layout.tsx), as provas do usuário (com as questões completas) e as de
 * vestibular (com o resumo das questões). Criar, editar e excluir salvam no back. As telas só
 * aparecem depois da primeira carga.
 */
export function ExamsProvider({ children }: Props) {
  const { token } = useUser();
  const { showError } = useErrorNotice();
  const [loaded, setLoaded] = useState(false);
  const [myRecords, setMyRecords] = useState<ApiExam[]>([]);
  const [entranceRecords, setEntranceRecords] = useState<ApiExam[]>([]);
  const [questionsByExam, setQuestionsByExam] = useState<Record<string, Question[]>>({});
  // Questões que já têm enunciado e alternativas
  const detailed = useRef(new Set<string>());
  const [questionAddedToastExamId, setQuestionAddedToastExamId] = useState<string | null>(null);
  const [disciplineStudy, setDisciplineStudy] = useState<ExamDisciplineStudy | null>(null);

  /** Questões completas de uma prova do usuário */
  const fetchDetailedQuestions = useCallback(
    async (examId: string) => {
      const items = await apiGetAll<ApiQuestion>(`/exams/${examId}/questions?details=true`, token);
      items.forEach((item) => detailed.current.add(item.id));
      return items.map((item) => toQuestion(examId, item));
    },
    [token],
  );

  useEffect(() => {
    if (!token) return;
    let active = true;
    (async () => {
      const [mine, entrance] = await Promise.all([
        apiGetAll<ApiExam>('/exams', token),
        apiGetAll<ApiExam>('/exams/entrance', token),
      ]);
      const [myQuestions, entranceQuestions] = await Promise.all([
        Promise.all(mine.map((exam) => fetchDetailedQuestions(exam.id))),
        Promise.all(
          entrance.map((exam) =>
            apiGetAll<ApiQuestionSummary>(`/exams/${exam.id}/questions`, token).then((items) =>
              items.map((item) => toQuestionSummary(exam.id, item)),
            ),
          ),
        ),
      ]);
      if (active) {
        setMyRecords(mine);
        setEntranceRecords(entrance);
        setQuestionsByExam({
          ...Object.fromEntries(mine.map((exam, index) => [exam.id, myQuestions[index]])),
          ...Object.fromEntries(entrance.map((exam, index) => [exam.id, entranceQuestions[index]])),
        });
      }
    })()
      .catch((err) => {
        if (active) showError(err);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [token, fetchDetailedQuestions, showError]);

  const getExamQuestions = useCallback(
    (examId: string) => {
      if (examId === DISCIPLINE_STUDY_EXAM_ID) {
        return disciplineStudy?.questions ?? NO_QUESTIONS;
      }
      return questionsByExam[examId] ?? NO_QUESTIONS;
    },
    [questionsByExam, disciplineStudy],
  );

  const exams = useMemo(
    () => myRecords.map((record) => toExam(record, questionsByExam[record.id] ?? NO_QUESTIONS)),
    [myRecords, questionsByExam],
  );

  const entranceExams = useMemo(
    () =>
      entranceRecords.map((record) => toExam(record, questionsByExam[record.id] ?? NO_QUESTIONS)),
    [entranceRecords, questionsByExam],
  );

  const allQuestions = useMemo(
    () => [...exams, ...entranceExams].flatMap((exam) => questionsByExam[exam.id] ?? NO_QUESTIONS),
    [exams, entranceExams, questionsByExam],
  );

  const getExam = useCallback(
    (examId: string) => {
      if (examId === DISCIPLINE_STUDY_EXAM_ID) {
        return disciplineStudy
          ? toExam(
              { id: DISCIPLINE_STUDY_EXAM_ID, title: disciplineStudy.title, origin: 'usuario' },
              disciplineStudy.questions,
            )
          : undefined;
      }
      return (
        exams.find((exam) => exam.id === examId) ??
        entranceExams.find((exam) => exam.id === examId)
      );
    },
    [exams, entranceExams, disciplineStudy],
  );

  /** Troca uma questão da lista de uma prova (ou acrescenta no fim, se for nova) */
  const putQuestion = useCallback((examId: string, question: Question) => {
    setQuestionsByExam((prev) => {
      const current = prev[examId] ?? [];
      const exists = current.some((item) => item.id === question.id);
      return {
        ...prev,
        [examId]: exists
          ? current.map((item) => (item.id === question.id ? question : item))
          : [...current, question],
      };
    });
  }, []);

  const loadQuestionDetails = useCallback(
    async (examId: string, questionId: string) => {
      if (detailed.current.has(questionId)) return true;
      try {
        const question = await apiRequest<ApiQuestion>(`/exams/${examId}/questions/${questionId}`, {
          token,
        });
        detailed.current.add(questionId);
        putQuestion(examId, toQuestion(examId, question));
        return true;
      } catch (err) {
        showError(err);
        return false;
      }
    },
    [token, putQuestion, showError],
  );

  const createExam = useCallback(
    async ({ title, questions }: NewExam) => {
      try {
        const record = await apiRequest<ApiExam>('/exams', {
          method: 'POST',
          body: { title, questions: questions.map((question) => toApiQuestion(question)) },
          token,
        });
        const examQuestions = await fetchDetailedQuestions(record.id);
        setMyRecords((prev) => [record, ...prev]);
        setQuestionsByExam((prev) => ({ ...prev, [record.id]: examQuestions }));
        return toExam(record, examQuestions);
      } catch (err) {
        showError(err);
        return null;
      }
    },
    [token, fetchDetailedQuestions, showError],
  );

  const updateExam = useCallback(
    async (examId: string, title: string) => {
      try {
        const record = await apiRequest<ApiExam>(`/exams/${examId}`, {
          method: 'PATCH',
          body: { title },
          token,
        });
        setMyRecords((prev) => prev.map((item) => (item.id === examId ? record : item)));
        return true;
      } catch (err) {
        showError(err);
        return false;
      }
    },
    [token, showError],
  );

  const deleteExam = useCallback(
    async (examId: string) => {
      try {
        await apiRequest(`/exams/${examId}`, { method: 'DELETE', token });
        setMyRecords((prev) => prev.filter((item) => item.id !== examId));
        setQuestionsByExam((prev) => {
          const next = { ...prev };
          delete next[examId];
          return next;
        });
        return true;
      } catch (err) {
        showError(err);
        return false;
      }
    },
    [token, showError],
  );

  const addQuestion = useCallback(
    async (examId: string, values: QuestionValues) => {
      try {
        const question = await apiRequest<ApiQuestion>(`/exams/${examId}/questions`, {
          method: 'POST',
          body: toApiQuestion(values),
          token,
        });
        detailed.current.add(question.id);
        putQuestion(examId, toQuestion(examId, question));
        setQuestionAddedToastExamId(examId);
        return true;
      } catch (err) {
        showError(err);
        return false;
      }
    },
    [token, putQuestion, showError],
  );

  const updateQuestion = useCallback(
    async (examId: string, questionId: string, values: QuestionValues) => {
      // As alternativas que já existem vão com o id, para as respostas antigas não perderem a
      // referência; as criadas no formulário vão sem, e o back cria
      const current = (questionsByExam[examId] ?? []).find((item) => item.id === questionId);
      const knownIds = new Set(current?.alternatives.map((alternative) => alternative.id));
      try {
        const question = await apiRequest<ApiQuestion>(`/exams/${examId}/questions/${questionId}`, {
          method: 'PATCH',
          body: toApiQuestion(values, knownIds),
          token,
        });
        putQuestion(examId, toQuestion(examId, question));
        return true;
      } catch (err) {
        showError(err);
        return false;
      }
    },
    [token, questionsByExam, putQuestion, showError],
  );

  const deleteQuestion = useCallback(
    async (examId: string, questionId: string) => {
      if ((questionsByExam[examId] ?? []).length <= 1) {
        return false;
      }
      try {
        await apiRequest(`/exams/${examId}/questions/${questionId}`, { method: 'DELETE', token });
        setQuestionsByExam((prev) => ({
          ...prev,
          [examId]: (prev[examId] ?? []).filter((question) => question.id !== questionId),
        }));
        return true;
      } catch (err) {
        // A última questão (RN-259) já é conferida antes; outro erro aparece no aviso
        if (!(err instanceof ApiError && err.code === 'LAST_QUESTION')) showError(err);
        return false;
      }
    },
    [token, questionsByExam, showError],
  );

  const startDisciplineStudy = useCallback(
    async ({ disciplineId, contentId, difficulty, quantity }: ExamDisciplineStudyChoices) => {
      try {
        const attempt = await apiRequest<ApiAttempt>('/study/exam-subject', {
          method: 'POST',
          body: {
            subjectId: disciplineId,
            ...(contentId && { topicId: contentId }),
            ...(difficulty && { difficulty: toApiDifficulty(difficulty) }),
            quantity,
          },
          token,
        });
        setDisciplineStudy({
          attemptId: attempt.attemptId,
          title: attempt.title,
          questions: attempt.questions.map((question) =>
            toAttemptQuestion(DISCIPLINE_STUDY_EXAM_ID, question),
          ),
        });
        return true;
      } catch (err) {
        showError(err);
        return false;
      }
    },
    [token, showError],
  );

  const hideQuestionAddedToast = useCallback(() => setQuestionAddedToastExamId(null), []);

  const value = useMemo(
    () => ({
      exams,
      entranceExams,
      getExam,
      getExamQuestions,
      allQuestions,
      loadQuestionDetails,
      createExam,
      updateExam,
      deleteExam,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      disciplineStudy,
      startDisciplineStudy,
      questionAddedToastExamId,
      hideQuestionAddedToast,
    }),
    [
      exams,
      entranceExams,
      getExam,
      getExamQuestions,
      allQuestions,
      loadQuestionDetails,
      createExam,
      updateExam,
      deleteExam,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      disciplineStudy,
      startDisciplineStudy,
      questionAddedToastExamId,
      hideQuestionAddedToast,
    ],
  );

  return <ExamsContext.Provider value={value}>{loaded ? children : null}</ExamsContext.Provider>;
}

/** Provas e questões do usuário e de vestibular. Só funciona dentro do ExamsProvider. */
export function useExams(): ExamsData {
  const context = useContext(ExamsContext);
  if (!context) {
    throw new Error('useExams precisa estar dentro do ExamsProvider.');
  }
  return context;
}
