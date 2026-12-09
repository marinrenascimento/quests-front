import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInputProps, View } from 'react-native';

import { ErrorText } from '@/components/atoms/ErrorText';
import { InputField } from '@/components/atoms/InputField';
import { Label } from '@/components/atoms/Label';
import { Palette } from '@/constants/theme';

type Props = TextInputProps & {
  label: string;
  /** 'filled' (login) ou 'outlined' (cadastro); também define o tamanho do label */
  variant?: 'filled' | 'outlined';
  error?: string;
  /**
   * Campo de senha com o olho no canto direito: começa oculto e cada toque alterna entre mostrar
   * e ocultar o texto (o ícone troca entre olho fechado e aberto). Cada campo guarda o próprio
   * estado, então dois campos de senha na mesma tela funcionam de forma independente. Com esta
   * prop, o secureTextEntry passado é ignorado.
   */
  passwordToggle?: boolean;
};

const TOGGLE_ICON_SIZE = { filled: 22, outlined: 18 } as const;

export function FormField({
  label,
  variant = 'filled',
  error,
  passwordToggle = false,
  ...inputProps
}: Props) {
  const outlined = variant === 'outlined';
  const [visible, setVisible] = useState(false);

  const input = (
    <InputField
      variant={variant}
      hasError={!!error}
      accessibilityLabel={label}
      {...inputProps}
      {...(passwordToggle
        ? {
            secureTextEntry: !visible,
            style: [inputProps.style, outlined ? styles.inputToggleCompact : styles.inputToggleRegular],
          }
        : null)}
    />
  );

  return (
    <View>
      <Label size={outlined ? 'compact' : 'regular'}>{label}</Label>
      <View style={outlined ? styles.gapCompact : styles.gapRegular} />
      {passwordToggle ? (
        <View>
          {input}
          <Pressable
            onPress={() => setVisible((current) => !current)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={visible ? `Ocultar ${label}` : `Mostrar ${label}`}
            style={[styles.toggle, outlined ? styles.toggleCompact : styles.toggleRegular]}>
            <MaterialCommunityIcons
              name={visible ? 'eye-outline' : 'eye-off-outline'}
              size={TOGGLE_ICON_SIZE[variant]}
              color={Palette.placeholder}
            />
          </Pressable>
        </View>
      ) : (
        input
      )}
      {error ? <ErrorText>{error}</ErrorText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  gapRegular: {
    height: 7,
  },
  gapCompact: {
    height: 6,
  },
  // Espaço à direita do texto para ele não passar por baixo do olho
  inputToggleRegular: {
    paddingRight: 48,
  },
  inputToggleCompact: {
    paddingRight: 38,
  },
  // Dentro do campo, centralizado na altura dele
  toggle: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  toggleRegular: {
    right: 14,
  },
  toggleCompact: {
    right: 10,
  },
});
