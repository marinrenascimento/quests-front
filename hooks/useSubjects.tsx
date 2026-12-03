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
import { apiRequest } from '@/utils/api';
import { normalizeSearch } from '@/utils/normalizeSearch';

type Subjects = {
  /** Disciplinas e conteúdos do catálogo do back (os mesmos para todos os usuários, RN-266) */
  disciplines: Discipline[];
  contents: DisciplineContent[];
  /**
   * Criam no back com o nome digitado e devolvem o item, para já selecioná-lo. Se já existir um
   * com o mesmo nome (sem contar acentos e maiúsculas, RN-045), devolvem o que existe. Com
   * erro, mostram o aviso e devolvem null.
   */
  addDiscipline: (name: string) => Promise<Discipline | null>;
  addContent: (disciplineId: string, name: string) => Promise<DisciplineContent | null>;
};

const SubjectsContext = createContext<Subjects | null>(null);

type Named = { id: string; name: string };

const sameName = (a: string, b: string) => normalizeSearch(a) === normalizeSearch(b);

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
      try {
        const discipline = await apiRequest<Named>('/subjects', {
          method: 'POST',
          body: { name: disciplineName },
          token,
        });
        setDisciplines((prev) => [...prev, discipline]);
        return discipline;
      } catch (err) {
        showError(err);
        return null;
      }
    },
    [token, showError],
  );

  const addContent = useCallback(
    async (disciplineId: string, contentName: string) => {
      const existing = latest.current.contents.find(
        (item) => item.disciplineId === disciplineId && sameName(item.name, contentName),
      );
      if (existing) return existing;
      try {
        const topic = await apiRequest<Named>(`/subjects/${disciplineId}/topics`, {
          method: 'POST',
          body: { name: contentName },
          token,
        });
        const content = { ...topic, disciplineId };
        setContents((prev) => [...prev, content]);
        return content;
      } catch (err) {
        showError(err);
        return null;
      }
    },
    [token, showError],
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
