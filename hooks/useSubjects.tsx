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

import { Discipline, DisciplineContent } from '@/constants/decks';
import { useErrorNotice } from '@/hooks/useErrorNotice';
import { useUser } from '@/hooks/useUser';
import { ApiError, apiRequest } from '@/utils/api';
import { normalizeSearch } from '@/utils/normalizeSearch';

type Subjects = {
  /** Disciplinas e conteúdos do catálogo do back (os mesmos para todos os usuários, RN-266) */
  disciplines: Discipline[];
  contents: DisciplineContent[];
  /**
   * Criam no back com o nome digitado e devolvem o item, para já selecioná-lo. Se já existir um
   * com o mesmo nome (sem contar acentos e maiúsculas, RN-045), devolvem o que existe, mesmo que
   * outra pessoa o tenha criado depois que a lista foi carregada. Com erro, rejeitam com um
   * ApiError cuja mensagem é a do campo (para o campo mostrar), sem abrir o aviso.
   */
  addDiscipline: (name: string) => Promise<Discipline>;
  addContent: (disciplineId: string, name: string) => Promise<DisciplineContent>;
};

const SubjectsContext = createContext<Subjects | null>(null);

type Named = { id: string; name: string };

const sameName = (a: string, b: string) => normalizeSearch(a) === normalizeSearch(b);

/** Status do back quando o nome já existe no catálogo */
const CONFLICT = 409;

/**
 * Erro da criação com a mensagem do campo nome, quando o back manda uma (ex.: "Informe a
 * Disciplina."), em vez da mensagem geral
 */
function fieldError(err: unknown): unknown {
  if (err instanceof ApiError && err.fields.name) {
    return new ApiError(err.status, err.code, err.fields.name, err.fields);
  }
  return err;
}

type Props = {
  children: ReactNode;
};

/**
 * Catálogo de disciplinas e conteúdos do back, o mesmo para os cards dos decks e para as questões
 * das provas (RN-047): uma disciplina ou um conteúdo criado num card aparece também ao cadastrar
 * uma questão, e vice-versa. Envolve as abas (app/(tabs)/_layout.tsx), para valer nas pilhas de
 * Meus Decks e de Minhas Provas. Carrega tudo ao abrir as abas.
 */
export function SubjectsProvider({ children }: Props) {
  const { token } = useUser();
  const { showError } = useErrorNotice();
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [contents, setContents] = useState<DisciplineContent[]>([]);
  // As funções de criar leem a lista atual sem mudar de referência a cada item novo
  const latest = useRef({ disciplines, contents });
  latest.current = { disciplines, contents };

  useEffect(() => {
    if (!token) return;
    let active = true;
    (async () => {
      const { items: subjects } = await apiRequest<{ items: Named[] }>('/subjects', { token });
      const topics = await Promise.all(
        subjects.map((subject) =>
          apiRequest<{ items: Named[] }>(`/subjects/${subject.id}/topics`, { token }).then(
            ({ items }) => items.map((topic) => ({ ...topic, disciplineId: subject.id })),
          ),
        ),
      );
      if (active) {
        setDisciplines(subjects);
        setContents(topics.flat());
      }
    })().catch((err) => {
      if (active) showError(err);
    });
    return () => {
      active = false;
    };
  }, [token, showError]);

  const addDiscipline = useCallback(
    async (disciplineName: string) => {
      const existing = latest.current.disciplines.find((item) => sameName(item.name, disciplineName));
      if (existing) return existing;
      let discipline: Named;
      try {
        discipline = await apiRequest<Named>('/subjects', {
          method: 'POST',
          body: { name: disciplineName },
          token,
        });
      } catch (err) {
        // Criada por outra pessoa depois que a lista foi carregada: usa a que já existe
        const found =
          err instanceof ApiError && err.status === CONFLICT
            ? await apiRequest<{ items: Named[] }>(
                `/subjects?search=${encodeURIComponent(disciplineName)}`,
                { token },
              )
                .then(({ items }) => items.find((item) => sameName(item.name, disciplineName)))
                .catch(() => undefined)
            : undefined;
        if (!found) throw fieldError(err);
        discipline = found;
      }
      setDisciplines((prev) =>
        prev.some((item) => item.id === discipline.id) ? prev : [...prev, discipline],
      );
      return discipline;
    },
    [token],
  );

  const addContent = useCallback(
    async (disciplineId: string, contentName: string) => {
      const existing = latest.current.contents.find(
        (item) => item.disciplineId === disciplineId && sameName(item.name, contentName),
      );
      if (existing) return existing;
      const path = `/subjects/${disciplineId}/topics`;
      let topic: Named;
      try {
        topic = await apiRequest<Named>(path, {
          method: 'POST',
          body: { name: contentName },
          token,
        });
      } catch (err) {
        // Criado por outra pessoa depois que a lista foi carregada: usa o que já existe
        const found =
          err instanceof ApiError && err.status === CONFLICT
            ? await apiRequest<{ items: Named[] }>(
                `${path}?search=${encodeURIComponent(contentName)}`,
                { token },
              )
                .then(({ items }) => items.find((item) => sameName(item.name, contentName)))
                .catch(() => undefined)
            : undefined;
        if (!found) throw fieldError(err);
        topic = found;
      }
      const content = { ...topic, disciplineId };
      setContents((prev) =>
        prev.some((item) => item.id === content.id) ? prev : [...prev, content],
      );
      return content;
    },
    [token],
  );

  const value = useMemo(
    () => ({ disciplines, contents, addDiscipline, addContent }),
    [disciplines, contents, addDiscipline, addContent],
  );

  return <SubjectsContext.Provider value={value}>{children}</SubjectsContext.Provider>;
}

/** Catálogo de disciplinas e conteúdos. Só funciona dentro do SubjectsProvider. */
export function useSubjects(): Subjects {
  const context = useContext(SubjectsContext);
  if (!context) {
    throw new Error('useSubjects precisa estar dentro do SubjectsProvider.');
  }
  return context;
}

/** Nomes das disciplinas e dos conteúdos por id, para montar rótulos "Disciplina - Conteúdo" */
export function useSubjectNames() {
  const { disciplines, contents } = useSubjects();
  return useMemo(
    () => ({
      disciplineNames: new Map(disciplines.map((item) => [item.id, item.name])),
      contentNames: new Map(contents.map((item) => [item.id, item.name])),
    }),
    [disciplines, contents],
  );
}
