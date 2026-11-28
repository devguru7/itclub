export type Language = 'en' | 'uz';

export interface LocalizedText {
  en: string;
  uz: string;
}

export interface PrimmChoice {
  label: LocalizedText;
  detail?: LocalizedText;
}

export interface PrimmSection {
  predictCode: string;
  question: LocalizedText;
  choices: PrimmChoice[];
  correctIndex: number;
  explanation: LocalizedText;
}

export interface LiveExample {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  code: string;
  sampleInputs?: string;
}

export interface ParsonsLine {
  id: string;
  code: string;
  correctIndent: number;
  isDistractor?: boolean;
}

export interface ParsonsProblem {
  prompt: LocalizedText;
  hint: LocalizedText;
  lines: ParsonsLine[];
}

export interface ExerciseTest {
  id: string;
  label: LocalizedText;
  testCode: string;
  failHint: LocalizedText;
}

export interface Exercise {
  id: string;
  title: LocalizedText;
  difficulty: 'foundation' | 'applied' | 'faded';
  prompt: LocalizedText;
  starterCode: string;
  sampleInputs?: string;
  hint: LocalizedText;
  solutionCode: string;
  tests: ExerciseTest[];
}

export interface BonusChallenge {
  title: LocalizedText;
  prompt: LocalizedText;
  starterCode: string;
  sampleInputs?: string;
  hint: LocalizedText;
}

export interface InstructorNotes {
  hook: LocalizedText;
  intentionalError: {
    title: LocalizedText;
    code: string;
    takeaway: LocalizedText;
  };
  pacingCue: LocalizedText;
  commonQuestions: Array<{
    q: LocalizedText;
    a: LocalizedText;
  }>;
}

export type LessonPublicationStatus = 'published' | 'extended' | 'draft';

export interface LessonData {
  id: string;
  moduleId: string;
  order: number;
  kind?: 'studio';
  status?: LessonPublicationStatus;
  durationMinutes: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  objectives: LocalizedText[];
  mathBridge: {
    formula: string;
    formulaCaption: LocalizedText;
    explanation: LocalizedText;
    economicsContext: LocalizedText;
  };
  primm: PrimmSection;
  liveExamples: LiveExample[];
  parsons: ParsonsProblem;
  exercises: Exercise[];
  bonusChallenge: BonusChallenge;
  instructorNotes: InstructorNotes;
}

/* === Guided Lesson Format (Lesson 0 & Future Visual Lessons) === */

export interface CodeSnippet {
  id: string;
  code: string;
  sampleInputs?: string;
}

export type ConceptVisualTemplate =
  | 'line-anatomy'
  | 'live-output'
  | 'static-illustration'
  | 'interactive-diagram'
  | 'mini-scene';

export interface LineAnatomyPart {
  id: 'function' | 'parens' | 'quotes';
  token: string;
  label: LocalizedText;
  lifeExample: LocalizedText;
  explanation: LocalizedText;
  boardPreview: string;
}

export interface ConceptBlock {
  conceptId: string;
  lifeExample: LocalizedText;
  explanation: LocalizedText;
  snippetRef: string;
  visual: {
    template: ConceptVisualTemplate;
    data?: {
      highlightToken?: string;
      parts?: LineAnatomyPart[];
      scene?: 'coffee-board' | 'cloakroom-board';
    };
  };
  tryIt: LocalizedText;
}

export type GuidedStepKind =
  | 'first-run'
  | 'first-edit'
  | 'two-lines'
  | 'anatomy'
  | 'first-error'
  | 'cloakroom-task';

export interface GuidedStepPrediction {
  prompt: LocalizedText;
  choices: LocalizedText[];
  correctIndex: number;
  feedbackCorrect: LocalizedText;
  feedbackWrong: LocalizedText;
}

export interface GuidedLessonStep {
  id: string;
  order: number;
  kind: GuidedStepKind;
  scene: 'coffee-board' | 'cloakroom-board';
  title: LocalizedText;
  question: LocalizedText;
  actionPrompt: LocalizedText;
  takeaway: LocalizedText;
  snippetRef: string;
  conceptRef?: string;
  allowSwapLines?: boolean;
  prediction?: GuidedStepPrediction;
  hints?: LocalizedText[];
  goalLines?: {
    first: LocalizedText;
    second: LocalizedText;
  };
}

export interface GuidedLessonData {
  id: string;
  moduleId: string;
  order: number;
  kind: 'guided';
  status: LessonPublicationStatus;
  durationMinutes: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  goal: LocalizedText;
  snippets: Record<string, CodeSnippet>;
  concepts: ConceptBlock[];
  steps: GuidedLessonStep[];
  instructorNotes: InstructorNotes;
}

export type AnyLessonData = LessonData | GuidedLessonData;

export function isGuidedLesson(lesson: AnyLessonData): lesson is GuidedLessonData {
  return lesson.kind === 'guided';
}

export interface ModuleMeta {
  id: string;
  number: string;
  title: LocalizedText;
  description: LocalizedText;
  topics: LocalizedText[];
  status: 'active' | 'extended' | 'coming-soon';
  footnote?: LocalizedText;
}

export interface GlossaryEntry {
  id: string;
  category: 'concept' | 'traceback' | 'function';
  term: string;
  title: LocalizedText;
  explanation: LocalizedText;
  example: string;
  fixTip?: LocalizedText;
}

export type PyodideStatus = 'idle' | 'loading' | 'ready' | 'running' | 'error';

export interface TestCaseResult {
  id: string;
  passed: boolean;
  message?: string;
}

/* === Extensible Execution Trace Events === */

export type ExecutionEventKind = 'output' | 'var' | 'branch' | 'loop' | 'return';

export interface ExecutionEvent {
  id: string;
  sequence: number;
  kind: ExecutionEventKind;
  text: string;
  sourceLine: number | null;
  ambiguous: boolean;
}

export interface ExecutionResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  cleanTraceback?: string;
  errorType?: string;
  errorMessage?: string;
  errorLine?: number | null;
  timedOut?: boolean;
  aborted?: boolean;
  durationMs: number;
  events: ExecutionEvent[];
  truncatedEventsCount: number;
  testResults?: TestCaseResult[];
}

export interface LessonCompletionRecord {
  primmSolved: boolean;
  parsonsSolved: boolean;
  solvedExercises: string[];
  completedSteps?: string[];
}

export type StudioTab = 'predict' | 'examples' | 'parsons' | 'practice' | 'bonus';
