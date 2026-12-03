import { Ref } from 'react';
import { StyleSheet, TextInput, TextInputProps } from 'react-native';

import { FontFamily, Palette } from '@/constants/theme';

type Props = TextInputProps & {
  /**
   * 'filled': fundo cinza sem borda (login). 'outlined': fundo branco com borda verde-clara
   * (cadastro). Com multiline, o campo fica mais alto e o texto começa no topo. Com
   * editable={false}, o fundo fica cinza (campo desabilitado).
   */
  variant?: 'filled' | 'outlined';
  hasError?: boolean;
  /** Referência do campo (ex.: tirar o foco depois de escolher uma opção) */
  ref?: Ref<TextInput>;
};

export function InputField({ variant = 'filled', hasError = false, style, ref, ...rest }: Props) {
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={Palette.placeholder}
      style={[
        styles.base,
        styles[variant],
        rest.multiline && styles.multiline,
        rest.editable === false && styles.disabled,
        hasError && styles.error,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: FontFamily.input,
    color: Palette.text,
    paddingVertical: 0,
  },
  filled: {
    height: 46,
    borderRadius: 12,
    paddingHorizontal: 18,
    fontSize: 15,
    backgroundColor: Palette.inputFill,
    borderWidth: 1,
    borderColor: Palette.inputFill,
  },
  outlined: {
    height: 34,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.inputBorder,
  },
  // Altura fixa trocada por mínima: o campo cresce com o texto (a tela rola)
  multiline: {
    height: undefined,
    minHeight: 96,
    paddingVertical: 10,
    textAlignVertical: 'top',
  },
  // Mesmo cinza do campo 'filled' do login
  disabled: {
    backgroundColor: Palette.inputFill,
  },
  error: {
    borderColor: Palette.error,
  },
});
