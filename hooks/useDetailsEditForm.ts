import { useState } from 'react';

type Values = {
  name: string;
  /** Só o deck tem descrição; na prova fica vazia */
  description: string;
};

type Options = {
  /** Valores atuais do deck ou da prova: os campos começam preenchidos com eles */
  initialValues: Values;
  /** Mensagem do nome vazio ao salvar (a mesma do cadastro) */
  nameRequiredMessage: string;
};

/**
 * Campos do Editar Deck e do Editar Prova (RN-380, RN-382), com a validação do cadastro: o nome é
 * obrigatório e o erro só aparece ao salvar, sumindo quando o usuário volta a digitar. "Cancelar"
 * aparece sempre e "Salvar" só com alteração, como no Editar Flashcard.
 */
export function useDetailsEditForm({ initialValues, nameRequiredMessage }: Options) {
  const [initial] = useState(initialValues);
  const [name, setName] = useState(initialValues.name);
  const [description, setDescription] = useState(initialValues.description);
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const hasChanges =
    name.trim() !== initial.name.trim() || description.trim() !== initial.description.trim();

  return {
    name,
    description,
    nameError,
    hasChanges,
    showCancel: true,
    showSave: hasChanges,
    setName: (text: string) => {
      setName(text);
      setNameError(undefined);
    },
    setDescription,
    /** Confere o nome e devolve os valores sem os espaços das pontas (null: tem erro na tela) */
    submit: (): Values | null => {
      const trimmed = name.trim();
      if (!trimmed) {
        setNameError(nameRequiredMessage);
        return null;
      }
      return { name: trimmed, description: description.trim() };
    },
  };
}

export type DetailsEditFormState = ReturnType<typeof useDetailsEditForm>;
