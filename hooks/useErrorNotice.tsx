import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';

import { ConfirmModal } from '@/components/organisms/ConfirmModal';
import { errorMessage } from '@/utils/api';

/** Aviso de erro das chamadas ao back (o mesmo modal de aviso do app, com um botão só) */
const ERROR_NOTICE_CONTENT = {
  title: 'Não Foi Possível Concluir',
  confirmLabel: 'Entendi',
};

type ErrorNotice = {
  /** Mostra o aviso com a mensagem do erro (a do back ou uma genérica) */
  showError: (err: unknown) => void;
};

const ErrorNoticeContext = createContext<ErrorNotice | null>(null);

type Props = {
  children: ReactNode;
};

/**
 * Aviso único para os erros das chamadas ao back que não pertencem a um campo (sem conexão,
 * prova de vestibular bloqueada, item não encontrado...). Fica na raiz do app.
 */
export function ErrorNoticeProvider({ children }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  // Guardada ao fechar, para o texto não sumir durante o fade
  const [lastMessage, setLastMessage] = useState('');

  const showError = useCallback((err: unknown) => {
    const text = errorMessage(err);
    setLastMessage(text);
    setMessage(text);
  }, []);

  const close = () => setMessage(null);
  const value = useMemo(() => ({ showError }), [showError]);

  return (
    <ErrorNoticeContext.Provider value={value}>
      {children}
      <ConfirmModal
        visible={message !== null}
        title={ERROR_NOTICE_CONTENT.title}
        description={message ?? lastMessage}
        confirmLabel={ERROR_NOTICE_CONTENT.confirmLabel}
        onConfirm={close}
        onCancel={close}
      />
    </ErrorNoticeContext.Provider>
  );
}

/** Aviso de erro. Só funciona dentro do ErrorNoticeProvider. */
export function useErrorNotice(): ErrorNotice {
  const context = useContext(ErrorNoticeContext);
  if (!context) {
    throw new Error('useErrorNotice precisa estar dentro do ErrorNoticeProvider.');
  }
  return context;
}
