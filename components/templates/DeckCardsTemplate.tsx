import { useRouter } from 'expo-router';

import { Toast } from '@/components/molecules/Toast';
import { FlashcardCardItem, FlashcardGrid } from '@/components/organisms/FlashcardGrid';
import { HelpLayout } from '@/components/organisms/HelpLayout';
import {
  HeaderAction,
  HeaderCircleAction,
  ListPageHeader,
} from '@/components/organisms/ListPageHeader';
import { TopBar } from '@/components/organisms/TopBar';
import { CardAction, CardActionKey } from '@/constants/decks';
import { useTopBarNavigation } from '@/hooks/useTopBarNavigation';

type Props = {
  /** Nome do deck no cabeçalho (vazio quando o deck não existe) */
  title: string;
  /** Cards com o rótulo "Disciplina - Conteúdo" de cada um e a frente */
  cards: FlashcardCardItem[];
  /** Mensagem da lista vazia ("Deck Não Encontrado") */
  emptyMessage: string;
  /** Botões abaixo do título (sem botões quando o deck não existe) */
  headerActions: HeaderAction[];
  /**
   * Editar e excluir o deck, no canto direito da linha do título (só para o dono; sem eles,
   * a linha fica só com o título)
   */
  titleActions?: HeaderCircleAction[];
  cardActions: CardAction[];
  onCardAction: (action: CardActionKey, cardId: string) => void;
  /** Toast no topo do conteúdo (ex.: depois de adicionar um card). Opcional. */
  toast?: { message: string; visible: boolean; onHide: () => void };
  backLabel: string;
};

/**
 * Template da tela de cards de um deck, aberta por cima de Meus Decks: TopBar sem aba em
 * destaque e uma lista só (a grade de cards), que rola levando junto o cabeçalho (voltar +
 * nome do deck) e os botões de ação. O voltar retorna à lista de decks. O toast (opcional)
 * aparece por cima da grade, logo abaixo do TopBar, sem empurrar o layout.
 */
export function DeckCardsTemplate({
  title,
  cards,
  emptyMessage,
  headerActions,
  titleActions,
  cardActions,
  onCardAction,
  toast,
  backLabel,
}: Props) {
  const router = useRouter();
  const handleTabPress = useTopBarNavigation();

  const handleBack = () => {
    // Volta para Meus Decks (com a rolagem preservada); aberta sem histórico, vai para a lista
    if (router.canDismiss()) {
      router.back();
    } else {
      router.replace('/(tabs)/decks');
    }
  };

  return (
    <HelpLayout
      scrollable={false}
      topBar={<TopBar onTabPress={handleTabPress} />}
      overlay={
        toast ? (
          <Toast message={toast.message} visible={toast.visible} onHide={toast.onHide} />
        ) : undefined
      }>
      <FlashcardGrid
        cards={cards}
        emptyMessage={emptyMessage}
        actions={cardActions}
        onAction={onCardAction}
        header={
          <ListPageHeader
            title={title}
            onBack={handleBack}
            backLabel={backLabel}
            fitTitle
            actions={headerActions}
            circleActions={titleActions}
          />
        }
      />
    </HelpLayout>
  );
}
