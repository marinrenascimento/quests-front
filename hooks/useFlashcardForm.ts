import { useState } from 'react';

import { LinkedCard } from '@/constants/decks';
import { useSubjectFields } from '@/hooks/useSubjectFields';

type Field = 'discipline' | 'content' | 'front' | 'back';
type Errors = Partial<Record<Field, string>>;

/** Valores atuais de um card que já existe (ids do catálogo de disciplinas e conteúdos) */
export type FlashcardInitialValues = {
  disciplineId: string;
  contentId: string;
  front: string;
  back: string;
};

type Options = {
  /** Mensagem de obrigatório de cada campo, mostrada abaixo dele ao salvar */
  requiredMessages: Record<Field, string>;
  /**
   * Edição: os campos começam com os valores do card. Com eles, Cancelar fica sempre visível e
   * Salvar só aparece quando algum valor for diferente do original. Sem eles, é uma criação (que
   * começa com todos os campos vazios, inclusive a disciplina).
   */
  initialValues?: FlashcardInitialValues;
};

/**
 * Campos do Novo Flashcard e do Editar Flashcard em estado local, com o padrão de validação do
 * cadastro de usuário: os erros de obrigatório só aparecem ao salvar e somem quando o campo é
 * preenchido de novo. Disciplina e conteúdo ficam no useSubjectFields (o mesmo das questões):
 * o conteúdo depende da disciplina, lista só os dela e é limpo quando a disciplina muda. A
 * visibilidade dos botões é decidida aqui (showCancel e showSave).
 */
export function useFlashcardForm({ requiredMessages, initialValues }: Options) {
  // Valores originais da edição, congelados na abertura da tela (base da comparação)
  const [original] = useState(initialValues);
  // Disciplina e conteúdo: as mesmas regras e o mesmo componente nos cards e nas questões
  const subjects = useSubjectFields({
    initialDisciplineId: original?.disciplineId,
    initialContentId: original?.contentId,
    onSelect: (field) => clearError(field),
  });
  const { disciplineId, contentId, discipline, content } = subjects;
  const [front, setFrontValue] = useState(original?.front ?? '');
  const [back, setBackValue] = useState(original?.back ?? '');
  const [errors, setErrors] = useState<Errors>({});

  const filled = front.trim() !== '' && back.trim() !== '';
  // Edição: alteração real em algum campo (textos comparados sem os espaços das pontas)
  const changed =
    original !== undefined &&
    (disciplineId !== original.disciplineId ||
      contentId !== original.contentId ||
      front.trim() !== original.front.trim() ||
      back.trim() !== original.back.trim());

  function clearError(field: Field) {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  return {
    /** Disciplina e conteúdo (SubjectFields) */
    subjects,
    front,
    back,
    errors,
    /**
     * Criação: Cancelar só aparece com frente e verso preenchidos (sem contar espaços).
     * Edição: sempre visível.
     */
    showCancel: original ? true : filled,
    /**
     * Criação: Salvar aparece com frente e verso preenchidos. Edição: só com alteração real. Em
     * ambos, a disciplina, o conteúdo, a frente e o verso são conferidos ao salvar.
     */
    showSave: original ? changed : filled,
    /**
     * Algo seria perdido ao sair (a seta e o voltar do Android pedem confirmação). Criação: texto
     * na frente ou no verso (escolher só a disciplina ou o conteúdo não conta). Edição: alteração
     * real em algum campo.
     */
    hasChanges: original ? changed : front.trim() !== '' || back.trim() !== '',
    setFront: (text: string) => {
      setFrontValue(text);
      clearError('front');
    },
    setBack: (text: string) => {
      setBackValue(text);
      clearError('back');
    },
    /**
     * Confere os campos obrigatórios e mostra os erros. Com tudo certo, devolve o card (sem id,
     * com frente e verso sem espaços nas pontas); senão, null.
     */
    submit: (): Omit<LinkedCard, 'id'> | null => {
      const nextErrors: Errors = {};
      if (!discipline) nextErrors.discipline = requiredMessages.discipline;
      if (!content) nextErrors.content = requiredMessages.content;
      if (!front.trim()) nextErrors.front = requiredMessages.front;
      if (!back.trim()) nextErrors.back = requiredMessages.back;

      setErrors(nextErrors);
      if (!discipline || !content || Object.keys(nextErrors).length > 0) {
        return null;
      }
      return { discipline, content, front: front.trim(), back: back.trim() };
    },
  };
}

export type FlashcardFormState = ReturnType<typeof useFlashcardForm>;
