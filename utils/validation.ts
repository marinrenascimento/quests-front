const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** E-mail com formato válido (o texto já deve vir sem espaços nas pontas) */
export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email);
}

/** Senha com pelo menos 8 caracteres, com letras e números (RN-009) */
export function isValidPassword(password: string): boolean {
  return password.length >= 8 && /\p{L}/u.test(password) && /\d/.test(password);
}

/** Limites do usuário do cadastro (RN-011), os mesmos que o back confere */
export const USERNAME_MIN_LENGTH = 5;
export const USERNAME_MAX_LENGTH = 15;

/** Usuário com de 5 a 15 caracteres (só confere o tamanho) */
export function hasValidUsernameLength(username: string): boolean {
  return username.length >= USERNAME_MIN_LENGTH && username.length <= USERNAME_MAX_LENGTH;
}

/** Usuário só com letras sem acento, números e "_", sem começar com "_" (RN-011) */
export function hasValidUsernameChars(username: string): boolean {
  return /^[A-Za-z0-9][A-Za-z0-9_]*$/.test(username);
}
