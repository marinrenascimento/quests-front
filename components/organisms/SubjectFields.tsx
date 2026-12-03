import { View } from 'react-native';

import { SearchSelectField } from '@/components/molecules/SearchSelectField';
import { HELP_MOCKUP_WIDTH, useMockupScale } from '@/hooks/useMockupScale';
import type { SubjectFieldsState } from '@/hooks/useSubjectFields';

/** Textos dos dois campos (os mesmos no Novo Flashcard e no Adicionar Questão) */
export type SubjectFieldsContent = {
  disciplineLabel: string;
  disciplinePlaceholder: string;
  /** Ação de criar, a partir do texto digitado (ex.: Criar Disciplina "Artes") */
  createDiscipline: (text: string) => string;
  contentLabel: string;
  contentPlaceholder: string;
  /** Conteúdo desabilitado, antes de escolher a disciplina */
  contentDisabledPlaceholder: string;
  createContent: (text: string) => string;
  /** Lista aberta sem nenhum item cadastrado */
  noOptions: string;
};

type Props = {
  content: SubjectFieldsContent;
  /** Escolhas, opções e ações dos campos (useSubjectFields) */
  subjects: SubjectFieldsState;
  /** Mensagens de obrigatório abaixo de cada campo (opcionais) */
  disciplineError?: string;
  contentError?: string;
};

/** Espaço entre os dois campos, em px do mockup da Help (o mesmo entre os campos dos formulários) */
const FIELD_GAP = 12;

/**
 * Disciplina e Conteúdo dos formulários de card e de questão (RN-045 a RN-048): dois campos de
 * pesquisa com criação no estilo do Notion. O conteúdo fica desabilitado ("Escolha uma
 * Disciplina Primeiro") até a disciplina ser escolhida e lista só os conteúdos dela; trocar a
 * disciplina limpa o conteúdo. Recriado a cada disciplina, o campo de conteúdo também esquece o
 * texto e o erro da disciplina anterior.
 */
export function SubjectFields({ content, subjects, disciplineError, contentError }: Props) {
  const { scale } = useMockupScale(HELP_MOCKUP_WIDTH);
  const hasDiscipline = subjects.disciplineId !== undefined;

  return (
    <View>
      <SearchSelectField
        label={content.disciplineLabel}
        placeholder={content.disciplinePlaceholder}
        options={subjects.disciplineOptions}
        selectedId={subjects.disciplineId}
        onSelect={subjects.selectDiscipline}
        onCreate={subjects.createDiscipline}
        createLabel={content.createDiscipline}
        emptyMessage={content.noOptions}
        error={disciplineError}
      />
      <View style={{ marginTop: scale(FIELD_GAP) }}>
        <SearchSelectField
          key={subjects.disciplineId ?? 'none'}
          label={content.contentLabel}
          placeholder={
            hasDiscipline ? content.contentPlaceholder : content.contentDisabledPlaceholder
          }
          options={subjects.contentOptions}
          selectedId={subjects.contentId}
          onSelect={subjects.selectContent}
          onCreate={subjects.createContent}
          createLabel={content.createContent}
          emptyMessage={content.noOptions}
          disabled={!hasDiscipline}
          error={contentError}
        />
      </View>
    </View>
  );
}
