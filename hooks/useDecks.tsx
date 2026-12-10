import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { Deck, DeckCard, LinkedCard } from '@/constants/decks';
import type { Difficulty } from '@/constants/study';
import { useErrorNotice } from '@/hooks/useErrorNotice';
import { useUser } from '@/hooks/useUser';
import { apiGetAll, apiRequest } from '@/utils/api';
import { ApiCard, ApiDeck, toApiDifficulty, toDeckCard } from '@/utils/apiTypes';

/** Dados do cadastro de deck no momento de salvar */
type NewDeck = {
  title: string;
  description: string;
  cards: LinkedCard[];
};

type DecksData = {
  /** Decks do usuário, os mais novos primeiro */
  decks: Deck[];
  /** Cards de um deck, na ordem dele */
  getDeckCards: (deck: Deck) => DeckCard[];
  /** Cria o deck com os cards no back e devolve o deck criado (null se falhou: o aviso aparece) */
  createDeck: (deck: NewDeck) => Promise<Deck | null>;
  /** Troca o nome e a descrição do deck (RN-380). Devolve se salvou. */
  updateDeck: (deckId: string, values: DeckEdit) => Promise<boolean>;
  /** Exclui o deck com todos os cards (RN-381). Devolve se excluiu. */
  deleteDeck: (deckId: string) => Promise<boolean>;
  /**
   * Adiciona um card no fim de um deck e pede o toast de sucesso em Cards do Deck. Devolve se
   * salvou.
   */
  addCardToDeck: (deckId: string, card: Omit<LinkedCard, 'id'>) => Promise<boolean>;
  /** Troca a disciplina, o conteúdo, a frente e o verso de um card. Devolve se salvou. */
  updateCard: (deckId: string, cardId: string, card: CardEdit) => Promise<boolean>;
  /**
   * Exclui um card. Se era o último, o back também exclui o deck (não existe deck sem cards).
   * Devolve { deckDeleted } ou null se falhou.
   */
  deleteCard: (deckId: string, cardId: string) => Promise<{ deckDeleted: boolean } | null>;
  /**
   * Guarda no card a dificuldade marcada numa revisão (vale a última marcação). Com a sessão, o
   * back também guarda o histórico dela.
   */
  saveCardDifficulty: (card: DeckCard, difficulty: Difficulty, sessionId?: string | null) => void;
  /**
   * Estudo por disciplina em andamento: deck temporário (nome "Disciplina - Conteúdo" e os cards
   * sorteados), que não entra em `decks`. null: nenhum estudo configurado.
   */
  disciplineStudy: DisciplineStudy | null;
  /** Guarda o deck temporário que a revisão do estudo por disciplina vai mostrar */
  startDisciplineStudy: (study: DisciplineStudy) => void;
  /** Deck cujo Cards do Deck deve mostrar o toast "Card Vinculado com Sucesso!" (ou null) */
  cardAddedToastDeckId: string | null;
  hideCardAddedToast: () => void;
};

/** Deck temporário do estudo por disciplina */
export type DisciplineStudy = {
  title: string;
  cards: DeckCard[];
  /** Disciplina e conteúdo escolhidos: a sessão de estudo é registrada com eles no back */
  disciplineId: string;
  contentId?: string;
};

const DecksContext = createContext<DecksData | null>(null);

/** Valores do deck que podem ser editados: os cards têm a própria edição */
export type DeckEdit = { title: string; description: string };

/** Valores do card que podem ser editados (os do formulário, já conferidos) */
export type CardEdit = Omit<LinkedCard, 'id'>;

/** Corpo de um card para o back: o conteúdo (topicId) já diz a disciplina */
const toApiCard = (card: CardEdit) => ({
  topicId: card.content.id,
  front: card.front,
  back: card.back,
});

/** Lista vazia estável (deck sem cards carregados) */
const NO_CARDS: DeckCard[] = [];

type Props = {
  children: ReactNode;
};

/**
 * Fonte única dos decks e cards lidos por Meus Decks, Cards do Deck e a revisão: carrega do back
 * os decks do usuário e os cards de cada um ao abrir a pilha de Meus Decks
 * (app/(tabs)/decks/_layout.tsx), que continua montada enquanto o app está aberto. Criar, editar
 * e excluir salvam no back e atualizam a lista com a resposta dele. As telas só aparecem depois
 * da primeira carga, para não piscar "nenhum deck" ou "não encontrado".
 */
export function DecksProvider({ children }: Props) {
  const { token } = useUser();
  const { showError } = useErrorNotice();
  const [loaded, setLoaded] = useState(false);
  const [deckRecords, setDeckRecords] = useState<Deck[]>([]);
  const [cardsByDeck, setCardsByDeck] = useState<Record<string, DeckCard[]>>({});
  const [cardAddedToastDeckId, setCardAddedToastDeckId] = useState<string | null>(null);
  const [disciplineStudy, setDisciplineStudy] = useState<DisciplineStudy | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;
    (async () => {
      const decks = await apiGetAll<ApiDeck>('/decks', token);
      const cards = await Promise.all(
        decks.map((deck) => apiGetAll<ApiCard>(`/decks/${deck.id}/cards`, token)),
      );
      if (active) {
        setDeckRecords(decks);
        setCardsByDeck(
          Object.fromEntries(decks.map((deck, index) => [deck.id, cards[index].map(toDeckCard)])),
        );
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
  }, [token, showError]);

  // A contagem sai da lista de cards carregada (fonte única)
  const decks = useMemo(
    () =>
      deckRecords.map((deck) => {
        const cards = cardsByDeck[deck.id];
        return cards && cards.length !== deck.cardsCount
          ? { ...deck, cardsCount: cards.length }
          : deck;
      }),
    [deckRecords, cardsByDeck],
  );

  const getDeckCards = useCallback(
    (deck: Deck) => cardsByDeck[deck.id] ?? NO_CARDS,
    [cardsByDeck],
  );

  const createDeck = useCallback(
    async ({ title, description, cards }: NewDeck) => {
      try {
        const deck = await apiRequest<ApiDeck>('/decks', {
          method: 'POST',
          body: { title, description, cards: cards.map(toApiCard) },
          token,
        });
        const deckCards = await apiGetAll<ApiCard>(`/decks/${deck.id}/cards`, token);
        setDeckRecords((prev) => [deck, ...prev]);
        setCardsByDeck((prev) => ({ ...prev, [deck.id]: deckCards.map(toDeckCard) }));
        return deck;
      } catch (err) {
        showError(err);
        return null;
      }
    },
    [token, showError],
  );

  const updateDeck = useCallback(
    async (deckId: string, values: DeckEdit) => {
      try {
        const updated = await apiRequest<ApiDeck>(`/decks/${deckId}`, {
          method: 'PATCH',
          body: values,
          token,
        });
        // Meus Decks, Cards do Deck e a revisão leem o nome novo da mesma fonte
        setDeckRecords((prev) => prev.map((deck) => (deck.id === deckId ? updated : deck)));
        return true;
      } catch (err) {
        showError(err);
        return false;
      }
    },
    [token, showError],
  );

  const deleteDeck = useCallback(
    async (deckId: string) => {
      try {
        await apiRequest(`/decks/${deckId}`, { method: 'DELETE', token });
        setDeckRecords((prev) => prev.filter((deck) => deck.id !== deckId));
        setCardsByDeck((prev) => {
          const next = { ...prev };
          delete next[deckId];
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

  const addCardToDeck = useCallback(
    async (deckId: string, card: Omit<LinkedCard, 'id'>) => {
      try {
        const created = await apiRequest<ApiCard>(`/decks/${deckId}/cards`, {
          method: 'POST',
          body: toApiCard(card),
          token,
        });
        setCardsByDeck((prev) => ({
          ...prev,
          [deckId]: [...(prev[deckId] ?? []), toDeckCard(created)],
        }));
        setCardAddedToastDeckId(deckId);
        return true;
      } catch (err) {
        showError(err);
        return false;
      }
    },
    [token, showError],
  );

  const updateCard = useCallback(
    async (deckId: string, cardId: string, card: CardEdit) => {
      try {
        const updated = toDeckCard(
          await apiRequest<ApiCard>(`/decks/${deckId}/cards/${cardId}`, {
            method: 'PATCH',
            body: toApiCard(card),
            token,
          }),
        );
        setCardsByDeck((prev) => ({
          ...prev,
          [deckId]: (prev[deckId] ?? []).map((item) => (item.id === cardId ? updated : item)),
        }));
        return true;
      } catch (err) {
        showError(err);
        return false;
      }
    },
    [token, showError],
  );

  const deleteCard = useCallback(
    async (deckId: string, cardId: string) => {
      try {
        const result = await apiRequest<{ deckDeleted: boolean }>(
          `/decks/${deckId}/cards/${cardId}`,
          { method: 'DELETE', token },
        );
        if (result.deckDeleted) {
          // Era o último card: o deck sai de Meus Decks
          setDeckRecords((prev) => prev.filter((deck) => deck.id !== deckId));
          setCardsByDeck((prev) => {
            const next = { ...prev };
            delete next[deckId];
            return next;
          });
        } else {
          setCardsByDeck((prev) => ({
            ...prev,
            [deckId]: (prev[deckId] ?? []).filter((card) => card.id !== cardId),
          }));
        }
        return result;
      } catch (err) {
        showError(err);
        return null;
      }
    },
    [token, showError],
  );

  const saveCardDifficulty = useCallback(
    (card: DeckCard, difficulty: Difficulty, sessionId?: string | null) => {
      setCardsByDeck((prev) => ({
        ...prev,
        [card.deckId]: (prev[card.deckId] ?? []).map((item) =>
          item.id === card.id ? { ...item, difficulty } : item,
        ),
      }));
      apiRequest(`/decks/${card.deckId}/cards/${card.id}/difficulty`, {
        method: 'PUT',
        body: { difficulty: toApiDifficulty(difficulty), ...(sessionId && { sessionId }) },
        token,
      }).catch(showError);
    },
    [token, showError],
  );

  const hideCardAddedToast = useCallback(() => setCardAddedToastDeckId(null), []);

  const value = useMemo(
    () => ({
      decks,
      getDeckCards,
      createDeck,
      updateDeck,
      deleteDeck,
      addCardToDeck,
      updateCard,
      deleteCard,
      saveCardDifficulty,
      disciplineStudy,
      startDisciplineStudy: setDisciplineStudy,
      cardAddedToastDeckId,
      hideCardAddedToast,
    }),
    [
      decks,
      getDeckCards,
      createDeck,
      updateDeck,
      deleteDeck,
      addCardToDeck,
      updateCard,
      deleteCard,
      saveCardDifficulty,
      disciplineStudy,
      cardAddedToastDeckId,
      hideCardAddedToast,
    ],
  );

  return <DecksContext.Provider value={value}>{loaded ? children : null}</DecksContext.Provider>;
}

/** Decks e cards do usuário. Só funciona dentro do DecksProvider. */
export function useDecks(): DecksData {
  const context = useContext(DecksContext);
  if (!context) {
    throw new Error('useDecks precisa estar dentro do DecksProvider.');
  }
  return context;
}
