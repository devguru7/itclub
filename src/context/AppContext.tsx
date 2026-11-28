import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Language, LessonCompletionRecord } from '../types/lesson';
import { getCodeStorageKey } from '../utils/lessonHelpers';
import { UI_COPY, type UiStrings } from '../i18n/uiCopy';

type ThemeMode = 'dark' | 'light';

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: UiStrings;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  instructorMode: boolean;
  setInstructorMode: (val: boolean) => void;
  toggleInstructorMode: () => void;
  projectorMode: boolean;
  setProjectorMode: (val: boolean) => void;
  toggleProjectorMode: () => void;
  progress: Record<string, LessonCompletionRecord>;
  markPrimmSolved: (lessonId: string) => void;
  markParsonsSolved: (lessonId: string) => void;
  markExerciseSolved: (lessonId: string, exerciseId: string) => void;
  markStepCompleted: (lessonId: string, stepId: string) => void;
  getSavedCode: (lessonId: string, exerciseId: string, starterCode: string) => string;
  saveCode: (lessonId: string, exerciseId: string, code: string) => void;
  resetSavedCode: (lessonId: string, exerciseId: string) => void;
  glossaryOpen: boolean;
  setGlossaryOpen: (open: boolean) => void;
  qrOpen: boolean;
  setQrOpen: (open: boolean) => void;
  notesOpen: boolean;
  setNotesOpen: (open: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const LANG_KEY = 'pystudio:lang';
const THEME_KEY = 'pystudio:theme';
const PROGRESS_KEY = 'pystudio:progress';
const TEACHER_KEY = 'pystudio:teacher';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_KEY);
      return saved === 'uz' ? 'uz' : 'en';
    } catch {
      return 'en';
    }
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [instructorMode, setInstructorModeState] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('teacher') === '1') {
        window.sessionStorage.setItem(TEACHER_KEY, '1');
        return true;
      }
      return window.sessionStorage.getItem(TEACHER_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [projectorMode, setProjectorMode] = useState<boolean>(false);
  const [progress, setProgress] = useState<Record<string, LessonCompletionRecord>>(
    () => readStorage<Record<string, LessonCompletionRecord>>(PROGRESS_KEY, {})
  );

  // In-memory mirror of editor code keyed strictly by `code:${lessonId}:${exerciseId}`
  // Completely decoupled from language state so EN <-> UZ never clears code.
  const [codeMap, setCodeMap] = useState<Record<string, string>>({});

  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // Sync Tailwind v4 `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore quota errors
    }
  }, [theme]);

  // Global Shift+Alt+T shortcut for Instructor Mode and Escape to close modals/drawers
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGlossaryOpen(false);
        setQrOpen(false);
        setNotesOpen(false);
        setShortcutsOpen(false);
        return;
      }
      if (e.shiftKey && e.altKey && (e.key === 'T' || e.key === 't')) {
        e.preventDefault();
        setInstructorModeState((prev) => {
          const next = !prev;
          try {
            window.sessionStorage.setItem(TEACHER_KEY, next ? '1' : '0');
          } catch {
            // ignore
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    try {
      window.localStorage.setItem(LANG_KEY, nextLang);
    } catch {
      // ignore
    }
  }, []);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setInstructorMode = useCallback((val: boolean) => {
    setInstructorModeState(val);
    if (!val) {
      setProjectorMode(false);
      setNotesOpen(false);
    }
    try {
      window.sessionStorage.setItem(TEACHER_KEY, val ? '1' : '0');
    } catch {
      // ignore
    }
  }, []);

  const toggleInstructorMode = useCallback(() => {
    setInstructorMode(!instructorMode);
  }, [instructorMode, setInstructorMode]);

  const toggleProjectorMode = useCallback(() => {
    setProjectorMode((prev) => !prev);
  }, []);

  const persistProgress = useCallback(
    (updater: (prev: Record<string, LessonCompletionRecord>) => Record<string, LessonCompletionRecord>) => {
      setProgress((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    []
  );

  const markPrimmSolved = useCallback(
    (lessonId: string) => {
      persistProgress((prev) => {
        const cur = prev[lessonId] ?? {
          primmSolved: false,
          parsonsSolved: false,
          solvedExercises: [],
        };
        if (cur.primmSolved) return prev;
        return { ...prev, [lessonId]: { ...cur, primmSolved: true } };
      });
    },
    [persistProgress]
  );

  const markParsonsSolved = useCallback(
    (lessonId: string) => {
      persistProgress((prev) => {
        const cur = prev[lessonId] ?? {
          primmSolved: false,
          parsonsSolved: false,
          solvedExercises: [],
        };
        if (cur.parsonsSolved) return prev;
        return { ...prev, [lessonId]: { ...cur, parsonsSolved: true } };
      });
    },
    [persistProgress]
  );

  const markExerciseSolved = useCallback(
    (lessonId: string, exerciseId: string) => {
      persistProgress((prev) => {
        const cur = prev[lessonId] ?? {
          primmSolved: false,
          parsonsSolved: false,
          solvedExercises: [],
        };
        if (cur.solvedExercises.includes(exerciseId)) return prev;
        return {
          ...prev,
          [lessonId]: {
            ...cur,
            solvedExercises: [...cur.solvedExercises, exerciseId],
          },
        };
      });
    },
    [persistProgress]
  );

  const markStepCompleted = useCallback(
    (lessonId: string, stepId: string) => {
      persistProgress((prev) => {
        const cur = prev[lessonId] ?? {
          primmSolved: false,
          parsonsSolved: false,
          solvedExercises: [],
          completedSteps: [],
        };
        const existing = cur.completedSteps ?? [];
        if (existing.includes(stepId)) return prev;
        return {
          ...prev,
          [lessonId]: {
            ...cur,
            completedSteps: [...existing, stepId],
          },
        };
      });
    },
    [persistProgress]
  );

  const getSavedCode = useCallback(
    (lessonId: string, exerciseId: string, starterCode: string): string => {
      const key = getCodeStorageKey(lessonId, exerciseId);
      if (key in codeMap) {
        return codeMap[key];
      }
      try {
        const stored = window.localStorage.getItem(key);
        if (stored !== null) {
          return stored;
        }
      } catch {
        // ignore
      }
      return starterCode;
    },
    [codeMap]
  );

  const saveCode = useCallback(
    (lessonId: string, exerciseId: string, code: string) => {
      const key = getCodeStorageKey(lessonId, exerciseId);
      setCodeMap((prev) => (prev[key] === code ? prev : { ...prev, [key]: code }));
      try {
        window.localStorage.setItem(key, code);
      } catch {
        // ignore
      }
    },
    []
  );

  const resetSavedCode = useCallback((lessonId: string, exerciseId: string) => {
    const key = getCodeStorageKey(lessonId, exerciseId);
    setCodeMap((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }, []);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: UI_COPY[lang],
        theme,
        setTheme,
        toggleTheme,
        instructorMode,
        setInstructorMode,
        toggleInstructorMode,
        projectorMode,
        setProjectorMode,
        toggleProjectorMode,
        progress,
        markPrimmSolved,
        markParsonsSolved,
        markExerciseSolved,
        markStepCompleted,
        getSavedCode,
        saveCode,
        resetSavedCode,
        glossaryOpen,
        setGlossaryOpen,
        qrOpen,
        setQrOpen,
        notesOpen,
        setNotesOpen,
        shortcutsOpen,
        setShortcutsOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside <AppProvider>');
  }
  return ctx;
}
