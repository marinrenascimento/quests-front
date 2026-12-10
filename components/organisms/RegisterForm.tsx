import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Checkbox } from '@/components/atoms/Checkbox';
import { LinkText } from '@/components/atoms/LinkText';
import { PrimaryButton } from '@/components/atoms/PrimaryButton';
import { SecondaryButton } from '@/components/atoms/SecondaryButton';
import { Title } from '@/components/atoms/Title';
import { FormField } from '@/components/molecules/FormField';
import {
  hasValidUsernameChars,
  hasValidUsernameLength,
  isValidEmail,
  isValidPassword,
  USERNAME_MAX_LENGTH,
} from '@/utils/validation';

export type RegisterValues = {
  name: string;
  username: string;
  email: string;
  password: string;
  remember: boolean;
};

type Field = 'name' | 'username' | 'email' | 'password' | 'confirmPassword';
type Errors = Partial<Record<Field, string>>;

type Props = {
  /** Chamado só quando a validação local passa */
  onSubmit: (values: RegisterValues) => void;
  onLoginPress: () => void;
  /** "Esqueceu Sua Senha?": abre o modal de suporte (não há recuperação de senha no app) */
  onForgotPasswordPress: () => void;
  /** Erros devolvidos pelo back (ex.: usuário ou e-mail já em uso), mostrados abaixo do campo */
  serverErrors?: Errors;
};

export function RegisterForm({ onSubmit, onLoginPress, onForgotPasswordPress, serverErrors }: Props) {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Errors>({});

  // Cada resposta de erro do back vem num objeto novo, então mostra de novo mesmo se repetir
  useEffect(() => {
    if (serverErrors) setErrors((prev) => ({ ...prev, ...serverErrors }));
  }, [serverErrors]);

  function clearError(field: Field) {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleSubmit() {
    const nextErrors: Errors = {};
    if (!name.trim()) nextErrors.name = 'Informe o Seu Nome.';
    // RN-011: de 5 a 15 caracteres, só letras, números e "_", sem começar com "_"
    if (!username.trim()) nextErrors.username = 'Informe o Seu Usuário.';
    else if (!hasValidUsernameLength(username.trim())) {
      nextErrors.username = 'O Usuário Precisa Ter de 5 a 15 Caracteres.';
    } else if (!hasValidUsernameChars(username.trim())) {
      nextErrors.username = 'Use Só Letras, Números e _ (Sem Começar com _).';
    }
    if (!email.trim()) nextErrors.email = 'Informe o Seu E-mail.';
    else if (!isValidEmail(email.trim())) nextErrors.email = 'Digite um E-mail Válido.';
    if (!password) nextErrors.password = 'Informe a Sua Senha.';
    else if (!isValidPassword(password)) nextErrors.password = 'Use Pelo Menos 8 Caracteres, com Letras e Números.';
    if (!confirmPassword) nextErrors.confirmPassword = 'Repita a Sua Senha.';
    else if (password !== confirmPassword) nextErrors.confirmPassword = 'As Senhas Não Coincidem.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      onSubmit({
        name: name.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
        remember,
      });
    }
  }

  return (
    <View>
      <Title size="compact">Crie uma Nova Conta!</Title>

      <View style={styles.firstField}>
        <FormField
          variant="outlined"
          label="Nome"
          placeholder="Digite o Seu Nome"
          value={name}
          onChangeText={(text) => {
            setName(text);
            clearError('name');
          }}
          error={errors.name}
          autoCapitalize="words"
          autoComplete="name"
          returnKeyType="next"
        />
      </View>

      <View style={styles.field}>
        <FormField
          variant="outlined"
          label="Usuário"
          placeholder="Digite o Seu Usuário"
          value={username}
          onChangeText={(text) => {
            setUsername(text);
            clearError('username');
          }}
          error={errors.username}
          maxLength={USERNAME_MAX_LENGTH}
          autoCapitalize="none"
          autoCorrect={false}
          // Diz ao navegador qual é o usuário: sem isso, ele salvava o e-mail no lugar
          autoComplete="username"
          returnKeyType="next"
        />
      </View>

      <View style={styles.field}>
        <FormField
          variant="outlined"
          label="E-mail"
          placeholder="Digite o Seu E-mail"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            clearError('email');
          }}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          returnKeyType="next"
        />
      </View>

      <View style={styles.field}>
        <FormField
          variant="outlined"
          label="Senha"
          placeholder="Digite a Sua Senha"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            clearError('password');
          }}
          error={errors.password}
          passwordToggle
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          returnKeyType="next"
        />
      </View>

      <View style={styles.field}>
        <FormField
          variant="outlined"
          label="Repita a Senha"
          placeholder="Repita a Sua Senha"
          value={confirmPassword}
          onChangeText={(text) => {
            setConfirmPassword(text);
            clearError('confirmPassword');
          }}
          error={errors.confirmPassword}
          passwordToggle
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />
      </View>

      <View style={styles.checkbox}>
        <Checkbox label="Lembrar de Mim" checked={remember} onChange={setRemember} size="compact" />
      </View>

      <View style={styles.primary}>
        <PrimaryButton title="Criar Conta" onPress={handleSubmit} size="compact" />
      </View>

      <View style={styles.secondary}>
        <SecondaryButton title="Já Tem Conta? Entrar" onPress={onLoginPress} size="compact" />
      </View>

      <View style={styles.link}>
        <LinkText title="Esqueceu Sua Senha?" size="compact" onPress={onForgotPasswordPress} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  firstField: {
    marginTop: 6,
  },
  field: {
    marginTop: 5,
  },
  checkbox: {
    marginTop: 6,
  },
  primary: {
    marginTop: 7,
  },
  secondary: {
    marginTop: 6,
  },
  link: {
    marginTop: 6,
  },
});
