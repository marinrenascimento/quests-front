import { router } from 'expo-router';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  BACKGROUNDS,
  BASIC_AVATARS,
  DEFAULT_AVATAR_ID,
  ProfileImageOption,
  UPGRADED_AVATARS,
} from '@/constants/profile';
import { useErrorNotice } from '@/hooks/useErrorNotice';
import { ApiError, apiRequest, setUnauthorizedHandler } from '@/utils/api';
import { ApiUser, fetchMe, LoginResponse } from '@/utils/authApi';
import { clearStoredToken, getStoredToken, storeToken } from '@/utils/tokenStorage';

type UserData = {
  name: string;
  username: string;
  email: string;
  /** Moedas: são os pontos do Rank (RN-092) */
  coins: number;
  /** Troca as moedas pelo total que o back devolveu (depois de revisão, prova ou jogo) */
  setCoins: (coins: number) => void;
  avatarId: string;
  /** Sem valor: o avatar aparece sem fundo */
  backgroundId?: string;
  avatar: ProfileImageOption;
  background?: ProfileImageOption;
  twoFactorEnabled: boolean;
  /**
   * Salva o nome e o e-mail no back (trocar o e-mail pede a senha, RN-332). Lança ApiError com o
   * erro de cada campo (ex.: e-mail em uso, senha incorreta).
   */
  updateAccount: (account: { name: string; email: string; password?: string }) => Promise<void>;
  /** Troca a senha no back, que confere a atual (RN-333). Lança ApiError com o erro do campo. */
  changePassword: (passwords: { currentPassword: string; newPassword: string }) => Promise<void>;
  /** Exclui a conta no back, que confere a senha (RN-339), e encerra a sessão */
  deleteAccount: (password: string) => Promise<void>;
  /** Pede a exportação dos dados (RN-338). Lança ApiError: o back ainda não oferece (501). */
  requestDataExport: () => Promise<void>;
  /** Escolhas do Perfil: mudam na hora e voltam ao valor anterior se o back recusar */
  selectAvatar: (id: string) => void;
  /** Sem id: tira o fundo */
  selectBackground: (id?: string) => void;
  setTwoFactorEnabled: (enabled: boolean) => void;
  /** Token da sessão (Bearer), para as chamadas ao back. Sem sessão: null. */
  token: string | null;
  /** Começa a sessão com a resposta do login. Com "Lembrar de Mim", guarda o token no aparelho. */
  signIn: (session: LoginResponse, remember: boolean) => Promise<void>;
  /** Encerra a sessão e apaga o token guardado (RN-002) */
  signOut: () => Promise<void>;
  /** Abre a sessão guardada, se houver e ainda valer. Devolve se deu certo (RN-002). */
  restoreSession: () => Promise<boolean>;
};

const UserContext = createContext<UserData | null>(null);

const ALL_AVATARS = [...BASIC_AVATARS, ...UPGRADED_AVATARS];

type Props = {
  children: ReactNode;
};

/**
 * Fonte única do usuário logado: TopBar, Rank e Perfil leem daqui. Fica na raiz do app, porque o
 * Perfil abre por cima das abas. Os dados vêm do back no login (ou da sessão guardada), e as
 * alterações do Perfil são salvas nele.
 */
export function UserProvider({ children }: Props) {
  const { showError } = useErrorNotice();
  const [token, setToken] = useState<string | null>(null);
  // Mesmo valor do token, para as funções lerem o atual sem mudar a cada login
  const tokenRef = useRef<string | null>(null);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [coins, setCoins] = useState(0);
  const [avatarId, setAvatarId] = useState(DEFAULT_AVATAR_ID);
  const [backgroundId, setBackgroundId] = useState<string | undefined>(undefined);
  const [twoFactorEnabled, setTwoFactor] = useState(false);

  const changeToken = useCallback((value: string | null) => {
    tokenRef.current = value;
    setToken(value);
  }, []);

  const applyUser = useCallback((user: ApiUser) => {
    setName(user.name);
    setUsername(user.username);
    setEmail(user.email);
    setCoins(user.coins);
    setAvatarId(user.avatarId ?? DEFAULT_AVATAR_ID);
    setBackgroundId(user.backgroundId ?? undefined);
    setTwoFactor(user.twoFactorEnabled);
  }, []);

  const reset = useCallback(() => {
    setName('');
    setUsername('');
    setEmail('');
    setCoins(0);
    setAvatarId(DEFAULT_AVATAR_ID);
    setBackgroundId(undefined);
    setTwoFactor(false);
  }, []);

  const signIn = useCallback(
    async (session: LoginResponse, remember: boolean) => {
      // Sem "Lembrar de Mim", o token fica só em memória: fechar o app encerra a sessão
      if (remember) {
        await storeToken(session.accessToken);
      } else {
        await clearStoredToken();
      }
      applyUser(session.user);
      changeToken(session.accessToken);
    },
    [applyUser, changeToken],
  );

  const signOut = useCallback(async () => {
    changeToken(null);
    reset();
    await clearStoredToken();
  }, [changeToken, reset]);

  const restoreSession = useCallback(async () => {
    const stored = await getStoredToken();
    if (!stored) return false;
    try {
      applyUser(await fetchMe(stored));
      changeToken(stored);
      return true;
    } catch (err) {
      // Token vencido ou de conta excluída: apaga. Sem conexão, guarda para tentar na próxima vez.
      if (err instanceof ApiError && err.status === 401) {
        await clearStoredToken();
      }
      return false;
    }
  }, [applyUser, changeToken]);

  // Token vencido no meio do uso (ou conta excluída em outro aparelho): volta para o login
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (!tokenRef.current) return;
      signOut();
      if (router.canDismiss()) router.dismissAll();
      router.replace('/login');
    });
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const updateAccount = useCallback(
    async (account: { name: string; email: string; password?: string }) => {
      const user = await apiRequest<ApiUser>('/me', {
        method: 'PATCH',
        body: account,
        token: tokenRef.current,
      });
      applyUser(user);
    },
    [applyUser],
  );

  const changePassword = useCallback(
    async (passwords: { currentPassword: string; newPassword: string }) => {
      await apiRequest('/me/password', { method: 'PUT', body: passwords, token: tokenRef.current });
    },
    [],
  );

  const deleteAccount = useCallback(
    async (password: string) => {
      await apiRequest('/me', { method: 'DELETE', body: { password }, token: tokenRef.current });
      await signOut();
    },
    [signOut],
  );

  const requestDataExport = useCallback(async () => {
    await apiRequest('/me/data-export', { method: 'POST', token: tokenRef.current });
  }, []);

  /** Muda na hora e salva; se o back recusar, volta ao valor anterior e mostra o aviso */
  const saveChoice = useCallback(
    async (path: string, body: unknown, rollback: () => void) => {
      try {
        applyUser(await apiRequest<ApiUser>(path, { method: 'PATCH', body, token: tokenRef.current }));
      } catch (err) {
        rollback();
        showError(err);
      }
    },
    [applyUser, showError],
  );

  const selectAvatar = useCallback(
    (id: string) => {
      const previous = avatarId;
      setAvatarId(id);
      saveChoice('/me/avatar', { avatarId: id }, () => setAvatarId(previous));
    },
    [avatarId, saveChoice],
  );

  const selectBackground = useCallback(
    (id?: string) => {
      const previous = backgroundId;
      setBackgroundId(id);
      saveChoice('/me/background', { backgroundId: id ?? null }, () => setBackgroundId(previous));
    },
    [backgroundId, saveChoice],
  );

  const setTwoFactorEnabled = useCallback(
    (enabled: boolean) => {
      const previous = twoFactorEnabled;
      setTwoFactor(enabled);
      saveChoice('/me/two-factor', { enabled }, () => setTwoFactor(previous));
    },
    [twoFactorEnabled, saveChoice],
  );

  const value = useMemo(
    () => ({
      name,
      username,
      email,
      coins,
      setCoins,
      avatarId,
      backgroundId,
      avatar: ALL_AVATARS.find((item) => item.id === avatarId) ?? BASIC_AVATARS[0],
      background: BACKGROUNDS.find((item) => item.id === backgroundId),
      twoFactorEnabled,
      updateAccount,
      changePassword,
      deleteAccount,
      requestDataExport,
      selectAvatar,
      selectBackground,
      setTwoFactorEnabled,
      token,
      signIn,
      signOut,
      restoreSession,
    }),
    [
      name,
      username,
      email,
      coins,
      avatarId,
      backgroundId,
      twoFactorEnabled,
      updateAccount,
      changePassword,
      deleteAccount,
      requestDataExport,
      selectAvatar,
      selectBackground,
      setTwoFactorEnabled,
      token,
      signIn,
      signOut,
      restoreSession,
    ],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

/** Usuário logado. Só funciona dentro do UserProvider. */
export function useUser(): UserData {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser precisa estar dentro do UserProvider.');
  }
  return context;
}
