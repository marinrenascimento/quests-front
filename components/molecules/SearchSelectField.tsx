import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputKeyPressEventData,
  View,
  ViewProps,
} from 'react-native';

import { ErrorText } from '@/components/atoms/ErrorText';
import { InputField } from '@/components/atoms/InputField';
import { Label } from '@/components/atoms/Label';
import { SelectOption } from '@/components/atoms/SelectOption';
import { FontFamily, Palette } from '@/constants/theme';
import { errorMessage } from '@/utils/api';
import { normalizeSearch } from '@/utils/normalizeSearch';

export type SearchSelectOption = { id: string; label: string };

export type SearchSelectFieldProps = {
  label: string;
  placeholder: string;
  options: SearchSelectOption[];
  /** Id da opção escolhida (sem valor: nada escolhido) */
  selectedId?: string;
  onSelect: (id: string) => void;
  /**
   * Recebe o texto digitado (sem espaços nas pontas) quando nenhuma opção tem exatamente esse
   * nome (sem contar maiúsculas e acentos). Junto com createLabel, liga a ação de criar; sem os
   * dois, o campo só escolhe entre as opções. Pode ser assíncrona: enquanto a promessa não
   * termina, a ação mostra o carregamento; se ela for rejeitada, o campo mostra a mensagem do
   * erro e nada é escolhido. Quem cria é quem escolhe o item novo (onSelect não é chamado).
   */
  onCreate?: (text: string) => Promise<void> | void;
  /** Texto da ação de criar, a partir do texto digitado (ex.: Criar Disciplina "Artes") */
  createLabel?: (text: string) => string;
  /** Lista aberta sem opções e sem texto digitado */
  emptyMessage: string;
  /**
   * Sem criação: texto da lista quando a pesquisa não encontra nada (ex.: "Nenhuma Disciplina
   * Encontrada"). Padrão: emptyMessage.
   */
  noResultsMessage?: string;
  /**
   * false: select simples, sem pesquisa (ex.: quantidade). Tocar no campo abre e fecha a lista,
   * sem teclado. Padrão: true.
   */
  searchable?: boolean;
  /** Campo cinza, sem foco nem lista (ex.: conteúdo antes de escolher a disciplina) */
  disabled?: boolean;
  /** Mensagem de erro abaixo do campo (opcional) */
  error?: string;
};

/** Linha da lista: uma opção existente ou a ação de criar (sempre a última) */
type Item = { kind: 'option'; option: SearchSelectOption } | { kind: 'create' };

/** Altura máxima da lista, em dp: 3,5 linhas de 40dp (a linha cortada indica que ela rola) */
const MAX_LIST_HEIGHT = 140;
const CHEVRON_SIZE = 20;
/** Espaço à direita do texto, para ele não passar por baixo da seta */
const INPUT_PADDING_RIGHT = 36;

/**
 * Web: o mousedown na lista não tira o foco do campo. Sem isso, o navegador tira o foco antes do
 * clique terminar, o onBlur fecha a lista e o clique se perde (a opção não era escolhida). No
 * celular, o mesmo papel é do keyboardShouldPersistTaps="handled" (aqui e no ScrollView da tela).
 */
const KEEP_FOCUS_PROPS = (
  Platform.OS === 'web'
    ? { onMouseDown: (event: { preventDefault: () => void }) => event.preventDefault() }
    : {}
) as ViewProps;

/**
 * Campo de seleção com pesquisa e criação, no estilo 'outlined' do cadastro: ao tocar, abre
 * abaixo do campo (no fluxo da tela, empurrando o conteúdo) a lista de opções filtrada pelo
 * texto digitado, sem diferenciar maiúsculas nem acentos. Sem texto, mostra todas. Se nenhuma
 * opção tiver exatamente o texto digitado, a última linha é a ação de criar com ele (quando a
 * criação está ligada); sem opções e sem criação, a mensagem de nenhum resultado. Tocar numa
 * opção (ou na ação) escolhe e fecha a lista; sair do campo também fecha, e o campo volta a
 * mostrar a escolhida. Teclado: setas navegam, Enter escolhe a linha em destaque e Esc fecha
 * (ao digitar, a primeira linha já fica em destaque). Com searchable={false}, vira um select
 * simples: o campo é um botão que abre e fecha a lista. Os textos vêm todos por props.
 */
export function SearchSelectField({
  label,
  placeholder,
  options,
  selectedId,
  onSelect,
  onCreate,
  createLabel,
  emptyMessage,
  noResultsMessage,
  searchable = true,
  disabled = false,
  error,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  /** Linha em destaque (teclado ou mouse); -1: nenhuma */
  const [activeIndex, setActiveIndex] = useState(-1);
  /** Texto sendo criado agora (null: nenhuma criação em andamento) */
  const [creatingText, setCreatingText] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const inputRef = useRef<TextInput>(null);
  const scrollRef = useRef<ScrollView>(null);
  const scrollY = useRef(0);
  const rowLayouts = useRef<Record<number, { y: number; height: number }>>({});
  // A criação termina depois de um await: não mexe no estado se a tela já fechou
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const selectedLabel = options.find((option) => option.id === selectedId)?.label ?? '';
  // Enquanto o texto é o da opção escolhida (campo recém-aberto), a lista mostra todas
  const search = !searchable || query === selectedLabel ? '' : normalizeSearch(query);
  const filtered = search
    ? options.filter((option) => normalizeSearch(option.label).includes(search))
    : options;
  const createText = query.trim();
  const createEnabled = searchable && onCreate !== undefined && createLabel !== undefined;
  // Sem duplicado: "física" ou "FISICA" não oferecem criar se "Física" já existe
  const exactMatch = options.some(
    (option) => normalizeSearch(option.label) === normalizeSearch(createText),
  );
  const creating = creatingText !== null;
  const showCreate = createEnabled && (creating || (createText.length > 0 && !exactMatch));
  const items: Item[] = [
    ...filtered.map((option): Item => ({ kind: 'option', option })),
    ...(showCreate ? [{ kind: 'create' } as const] : []),
  ];
  const active = activeIndex < items.length ? activeIndex : -1;
  // Sem opções: com texto pesquisado, "nenhum resultado"; sem texto, a lista está vazia
  const emptyText = search && noResultsMessage ? noResultsMessage : emptyMessage;
  const shownError = createError ?? error;

  const openList = () => {
    if (disabled) return;
    setQuery(selectedLabel);
    setActiveIndex(-1);
    setOpen(true);
  };

  const closeList = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  /** Fecha a lista e tira o foco do campo (o teclado do celular desce) */
  const finish = () => {
    closeList();
    if (searchable) {
      if (inputRef.current?.isFocused()) inputRef.current.blur();
    } else {
      Keyboard.dismiss();
    }
  };

  const choose = (id: string) => {
    if (creating) return;
    setCreateError(null);
    onSelect(id);
    finish();
  };

  const create = async () => {
    if (creating || !onCreate) return;
    const text = createText;
    if (!text) return;
    setCreatingText(text);
    setCreateError(null);
    try {
      await onCreate(text);
      if (!mounted.current) return;
      setCreatingText(null);
      finish();
    } catch (err) {
      if (!mounted.current) return;
      setCreatingText(null);
      setCreateError(errorMessage(err));
    }
  };

  const pick = (index: number) => {
    const item = items[index];
    if (!item) return;
    if (item.kind === 'option') {
      choose(item.option.id);
    } else {
      void create();
    }
  };

  /** Rola a lista só o necessário para a linha em destaque aparecer inteira */
  const revealRow = (index: number) => {
    const row = rowLayouts.current[index];
    if (!row) return;
    if (row.y < scrollY.current) {
      scrollRef.current?.scrollTo({ y: row.y, animated: false });
    } else if (row.y + row.height > scrollY.current + MAX_LIST_HEIGHT) {
      scrollRef.current?.scrollTo({ y: row.y + row.height - MAX_LIST_HEIGHT, animated: false });
    }
  };

  const moveActive = (delta: number) => {
    if (items.length === 0) return;
    // Sem destaque, ↓ vai para a primeira e ↑ para a última; nas pontas, dá a volta
    const start = delta > 0 ? 0 : items.length - 1;
    const next = active < 0 ? start : (active + delta + items.length) % items.length;
    setActiveIndex(next);
    revealRow(next);
  };

  const handleChangeText = (text: string) => {
    setQuery(text);
    setCreateError(null);
    setOpen(true);
    // Com texto, a primeira linha fica em destaque (Enter já escolhe), como no Notion
    setActiveIndex(text.trim() ? 0 : -1);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleKeyPress = (event: NativeSyntheticEvent<TextInputKeyPressEventData>) => {
    const { key } = event.nativeEvent;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        openList();
        return;
      }
      moveActive(key === 'ArrowDown' ? 1 : -1);
    } else if (key === 'Escape' && open) {
      event.preventDefault();
      setQuery(selectedLabel);
      closeList();
    } else if (key === 'Enter' && Platform.OS === 'web' && open && active >= 0) {
      // Web: evita que o Enter tire o foco do campo; no celular, o Enter chega pelo onSubmitEditing
      event.preventDefault();
      pick(active);
    }
  };

  const handleSubmit = () => {
    if (open && active >= 0) {
      pick(active);
    } else {
      finish();
    }
  };

  const chevron = (
    <View pointerEvents="none" style={styles.chevron}>
      <MaterialCommunityIcons
        name={open ? 'chevron-up' : 'chevron-down'}
        size={CHEVRON_SIZE}
        color={disabled ? Palette.placeholder : Palette.forest}
      />
    </View>
  );

  return (
    <View>
      <Label size="compact">{label}</Label>
      <View style={styles.labelGap} />
      {searchable ? (
        <View>
          <InputField
            ref={inputRef}
            variant="outlined"
            value={open ? query : selectedLabel}
            onChangeText={handleChangeText}
            onFocus={openList}
            onBlur={closeList}
            onKeyPress={handleKeyPress}
            onSubmitEditing={handleSubmit}
            // O Enter escolhe a linha em destaque sem fechar o teclado antes da hora
            submitBehavior="submit"
            placeholder={placeholder}
            editable={!disabled}
            hasError={!!shownError}
            accessibilityLabel={label}
            accessibilityState={{ disabled, expanded: open, busy: creating }}
            autoCapitalize="sentences"
            autoCorrect={false}
            returnKeyType="done"
            style={styles.input}
          />
          {chevron}
        </View>
      ) : (
        // Select simples: o botão recebe o toque e o leitor de tela; o campo é só a aparência
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityValue={{ text: selectedLabel || placeholder }}
          accessibilityState={{ disabled, expanded: open }}
          disabled={disabled}
          onPress={() => {
            Keyboard.dismiss();
            setOpen((current) => !current);
          }}>
          <View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants">
            <InputField
              variant="outlined"
              value={selectedLabel}
              placeholder={placeholder}
              editable={!disabled}
              hasError={!!shownError}
              style={styles.input}
            />
            {chevron}
          </View>
        </Pressable>
      )}
      {shownError ? <ErrorText>{shownError}</ErrorText> : null}
      {open ? (
        <View style={styles.list} {...KEEP_FOCUS_PROPS}>
          {/* Lista curta com altura máxima: ScrollView próprio, aninhado no da tela */}
          <ScrollView
            ref={scrollRef}
            style={styles.listScroll}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            bounces={false}
            scrollEventThrottle={16}
            onScroll={(event) => {
              scrollY.current = event.nativeEvent.contentOffset.y;
            }}>
            {items.map((item, index) => {
              const rowProps = {
                active: index === active,
                onHoverIn: () => setActiveIndex(index),
                onLayout: (event: { nativeEvent: { layout: { y: number; height: number } } }) => {
                  rowLayouts.current[index] = event.nativeEvent.layout;
                },
              };
              return item.kind === 'option' ? (
                <SelectOption
                  key={item.option.id}
                  label={item.option.label}
                  selected={item.option.id === selectedId}
                  onPress={() => choose(item.option.id)}
                  {...rowProps}
                />
              ) : (
                <SelectOption
                  key="create"
                  icon="plus"
                  label={createLabel?.(creatingText ?? createText) ?? ''}
                  loading={creating}
                  onPress={() => void create()}
                  {...rowProps}
                />
              );
            })}
            {items.length === 0 ? (
              <Text maxFontSizeMultiplier={1.3} style={styles.empty}>
                {emptyText}
              </Text>
            ) : null}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

type Props = SearchSelectFieldProps;

const styles = StyleSheet.create({
  // Mesmo espaço entre rótulo e campo do FormField 'outlined'
  labelGap: {
    height: 6,
  },
  input: {
    paddingRight: INPUT_PADDING_RIGHT,
  },
  chevron: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 8,
    justifyContent: 'center',
  },
  // Mesma borda e raio do campo 'outlined'
  list: {
    marginTop: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Palette.inputBorder,
    backgroundColor: Palette.white,
    overflow: 'hidden',
  },
  listScroll: {
    maxHeight: MAX_LIST_HEIGHT,
  },
  empty: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FontFamily.input,
    fontSize: 13,
    color: Palette.placeholder,
  },
});
