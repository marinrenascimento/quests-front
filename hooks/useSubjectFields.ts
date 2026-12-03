import { useRef, useState } from 'react';

import type { SearchSelectOption } from '@/components/molecules/SearchSelectField';
import { useSubjects } from '@/hooks/useSubjects';

type Options = {
  /** Edição: ids já escolhidos ao abrir a tela. Sem eles, os dois campos começam vazios. */
  initialDisciplineId?: string;
  initialContentId?: string;
  /** Chamado a cada escolha (ex.: para o formulário limpar o erro de obrigatório do campo) */
  onSelect?: (field: 'discipline' | 'content') => void;
};

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'pt-BR');

const toOption = (item: { id: string; name: string }): SearchSelectOption => ({
  id: item.id,
  label: item.name,
});

/**
 * Disciplina e conteúdo escolhidos nos formulários de card e de questão (RN-045 a RN-048), com
 * as regras entre os dois campos: o conteúdo só lista os da disciplina escolhida, o conteúdo
 * criado fica ligado a ela e trocar a disciplina limpa o conteúdo. Criar salva no catálogo do
 * back (useSubjects) e já escolhe o item; com erro, a promessa é rejeitada e nada é escolhido
 * (o campo mostra a mensagem). Usado pelo componente SubjectFields.
 */
export function useSubjectFields({ initialDisciplineId, initialContentId, onSelect }: Options = {}) {
  const { disciplines, contents, addDiscipline, addContent } = useSubjects();
  const [disciplineId, setDisciplineId] = useState(initialDisciplineId);
  const [contentId, setContentId] = useState(initialContentId);
  // Disciplina atual, lida depois do await da criação de um conteúdo
  const currentDisciplineId = useRef(disciplineId);
  currentDisciplineId.current = disciplineId;

  const discipline = disciplines.find((item) => item.id === disciplineId);
  // Só vale se for da disciplina escolhida
  const content = contents.find(
    (item) => item.id === contentId && item.disciplineId === disciplineId,
  );

  function selectDiscipline(id: string) {
    if (id !== disciplineId) {
      setContentId(undefined);
    }
    setDisciplineId(id);
    onSelect?.('discipline');
  }

  function selectContent(id: string) {
    setContentId(id);
    onSelect?.('content');
  }

  return {
    disciplineId,
    contentId,
    /** Itens escolhidos (undefined enquanto nada foi escolhido) */
    discipline,
    content,
    disciplineOptions: [...disciplines].sort(byName).map(toOption),
    /** Vazio enquanto nenhuma disciplina foi escolhida */
    contentOptions: contents
      .filter((item) => item.disciplineId === disciplineId)
      .sort(byName)
      .map(toOption),
    selectDiscipline,
    selectContent,
    /** Cria (ou reaproveita, se já existir com o mesmo nome) e escolhe; rejeita com erro */
    createDiscipline: async (name: string) => {
      const created = await addDiscipline(name);
      selectDiscipline(created.id);
    },
    /** Cria ligado à disciplina escolhida e escolhe; rejeita com erro */
    createContent: async (name: string) => {
      if (!disciplineId) {
        throw new Error('Escolha uma Disciplina Primeiro.');
      }
      const created = await addContent(disciplineId, name);
      // A disciplina mudou enquanto salvava: o conteúdo é de outra, não é escolhido
      if (currentDisciplineId.current === disciplineId) {
        selectContent(created.id);
      }
    },
  };
}

export type SubjectFieldsState = ReturnType<typeof useSubjectFields>;
