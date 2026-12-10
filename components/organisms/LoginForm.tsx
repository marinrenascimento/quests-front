import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Checkbox } from '@/components/atoms/Checkbox';
import { LinkText } from '@/components/atoms/LinkText';
import { PrimaryButton } from '@/components/atoms/PrimaryButton';
import { SecondaryButton } from '@/components/atoms/SecondaryButton';
import { Title } from '@/components/atoms/Title';
import { FormField } from '@/components/molecules/FormField';

export type LoginValues = {
  username: string;
  password: string;
  remember: boolean;
};

type Errors = Partial<Record<'username' | 'password', string>>;

type Props = {
  /** Chamado só quando a validação local passa */
  onSubmit: (values: LoginValues) => void;
  onRegisterPress: () => void;
  /** "Esqueceu Sua Senha?": abre o modal de suporte (não há recuperação de senha no app) */
  onForgotPasswordPress: () => void;
  /** Erros devolvidos pelo back para um campo, mostrados abaixo dele */
  serverErrors?: Errors;
  /**
   * Valor inicial do "Lembrar de Mim" (padrão: marcado, RN-005). Vindo do cadastro, é o que o
   * usuário deixou lá; se mudar, a caixa acompanha.
   */
  defaultRemember?: boolean;
};

export function LoginForm({
  onSubmit,
  onRegisterPress,
  onForgotPasswordPress,
  serverErrors,
  defaultRemember = true,
}: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(defaultRemember);
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    setRemember(defaultRemember);
  }, [defaultRemember]);

  // Cada resposta de erro do back vem num objeto novo, então mostra de novo mesmo se repetir
  useEffect(() => {
    if (serverErrors) setErrors((prev) => ({ ...prev, ...serverErrors }));
  }, [serverErrors]);

  function handleSubmit() {
    const nextErrors: Errors = {};
    if (!username.trim()) nextErrors.username = 'Informe o Seu Usuário.';
    if (!password) nextErrors.password = 'Informe a Sua Senha.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      onSubmit({ username: username.trim(), password, remember });
    }
  }

  return (
    <View>
      <Title>{'Inicie Sua Sessão\nde Estudos!'}</Title>

      <View style={styles.firstField}>
        <FormField
          label="Usuário"
          placeholder="Digite o Seu Usuário"
          value={username}
          onChangeText={(text) => {
            setUsername(text);
            setErrors((prev) => ({ ...prev, username: undefined }));
          }}
          error={errors.username}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          returnKeyType="next"
        />
      </View>

      <View style={styles.field}>
        <FormField
          label="Senha"
          placeholder="Digite a Sua Senha"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setErrors((prev) => ({ ...prev, password: undefined }));
          }}
          error={errors.password}
          passwordToggle
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />
      </View>

      <View style={styles.checkbox}>
        <Checkbox label="Lembrar de Mim" checked={remember} onChange={setRemember} />
      </View>

      <View style={styles.primary}>
        <PrimaryButton title="Login" onPress={handleSubmit} />
      </View>

      <View style={styles.secondary}>
        <SecondaryButton title="Não Tem Conta? Cadastre-se" onPress={onRegisterPress} />
      </View>

      <View style={styles.link}>
        <LinkText title="Esqueceu Sua Senha?" onPress={onForgotPasswordPress} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  firstField: {
    marginTop: 17,
  },
  field: {
    marginTop: 14,
  },
  checkbox: {
    marginTop: 16,
  },
  primary: {
    marginTop: 15,
  },
  secondary: {
    marginTop: 11,
  },
  link: {
    marginTop: 12,
  },
});
