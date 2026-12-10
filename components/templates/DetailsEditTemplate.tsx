import { BodyText } from '@/components/atoms/BodyText';
import { FormActions } from '@/components/molecules/FormActions';
import { FormField } from '@/components/molecules/FormField';
import { ReportHeader } from '@/components/molecules/ReportHeader';
import { DeckForm } from '@/components/organisms/DeckForm';
import { HelpLayout } from '@/components/organisms/HelpLayout';
import { TopBar } from '@/components/organisms/TopBar';
import type { DetailsEditFormState } from '@/hooks/useDetailsEditForm';
import { HELP_MOCKUP_WIDTH, useMockupScale } from '@/hooks/useMockupScale';
import { useTopBarNavigation } from '@/hooks/useTopBarNavigation';

type Content = {
  title: string;
  nameLabel: string;
  namePlaceholder: string;
  saveLabel: string;
  cancelLabel: string;
};

type Props = {
  content: Content;
  /**
   * Campo de descrição (só no Editar Deck), com o limite do cadastro. Sem ele, a tela tem só o
   * nome (Editar Prova).
   */
  description?: { label: string; placeholder: string; maxLength: number };
  /** Valores, erro e visibilidade dos botões (useDetailsEditForm) */
  form: DetailsEditFormState;
  onSave: () => void;
  /** "Cancelar" e a seta: perguntam só se houver alteração não salva */
  onCancel: () => void;
  onBack: () => void;
  /** Deck ou prova inexistente: no lugar do formulário, só esta mensagem. Opcional. */
  notFoundMessage?: string;
  backLabel: string;
};

/** Espaço acima da mensagem de item inexistente: o mesmo das grades vazias, em px do mockup */
const NOT_FOUND_TOP = 24;

/**
 * Template do Editar Deck e do Editar Prova: TopBar sem aba em destaque, cabeçalho (voltar +
 * título) e os mesmos campos do cadastro, já preenchidos (nome e, no deck, a descrição), com
 * Cancelar e Salvar embaixo. O conteúdo rola e encolhe acima do teclado.
 */
export function DetailsEditTemplate({
  content,
  description,
  form,
  onSave,
  onCancel,
  onBack,
  notFoundMessage,
  backLabel,
}: Props) {
  const { scale } = useMockupScale(HELP_MOCKUP_WIDTH);
  const handleTabPress = useTopBarNavigation();
  const nameField = {
    label: content.nameLabel,
    placeholder: content.namePlaceholder,
    value: form.name,
    onChangeText: form.setName,
    error: form.nameError,
  };

  return (
    <HelpLayout keyboardAware topBar={<TopBar onTabPress={handleTabPress} />}>
      <ReportHeader title={content.title} onBack={onBack} backLabel={backLabel} />
      {notFoundMessage ? (
        <BodyText align="center" style={{ marginTop: scale(NOT_FOUND_TOP) }}>
          {notFoundMessage}
        </BodyText>
      ) : (
        <>
          {description ? (
            <DeckForm
              name={nameField}
              description={{
                ...description,
                value: form.description,
                onChangeText: form.setDescription,
              }}
            />
          ) : (
            <FormField
              variant="outlined"
              {...nameField}
              autoCapitalize="sentences"
              returnKeyType="done"
            />
          )}
          <FormActions
            saveLabel={content.saveLabel}
            cancelLabel={content.cancelLabel}
            onSave={onSave}
            onCancel={onCancel}
            visible
            cancelVisible={form.showCancel}
            saveVisible={form.showSave}
          />
        </>
      )}
    </HelpLayout>
  );
}
