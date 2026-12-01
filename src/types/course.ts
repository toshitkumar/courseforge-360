export type BlockType =
  | 'hero_text'
  | 'process'
  | 'accordion'
  | 'tabs'
  | 'flashcards'
  | 'hotspot'
  | 'sorting'
  | 'scenario'
  | 'quiz'
  | 'code_lab'
  | 'sop_gate';

export interface ProcessStep {
  id: string;
  title: string;
  summary: string;
  tip?: string;
}

export interface AccordionItem {
  id: string;
  title: string;
  content: string;
}

export interface TabItem {
  id: string;
  label: string;
  heading: string;
  body: string;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  tag?: string;
}

export interface HotspotPin {
  id: string;
  xPct: number; // 0-100
  yPct: number; // 0-100
  label: string;
  description: string;
  badge?: string;
}

export interface SortingItem {
  id: string;
  text: string;
  category: 'A' | 'B';
}

export interface ScenarioChoice {
  id: string;
  label: string;
  outcomeTitle: string;
  outcomeFeedback: string;
  isOptimal: boolean;
  xpDelta: number;
  jumpToLessonId?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  rationale: string;
}

export interface CourseVariableRule {
  id: string;
  variableName: string;
  operator: '>=' | '<=' | '===' | '!=';
  targetValue: string;
  action: 'unlock_lesson' | 'jump_to_lesson' | 'award_badge' | 'show_remedial';
  targetLessonId?: string;
  message: string;
}

export interface CourseBlock {
  id: string;
  type: BlockType;
  title: string;
  // hero_text
  body?: string;
  callout?: string;
  // process
  steps?: ProcessStep[];
  // accordion
  accordionItems?: AccordionItem[];
  // tabs
  tabItems?: TabItem[];
  // flashcards
  flashcards?: FlashcardItem[];
  // hotspot
  hotspotImageUrl?: string;
  hotspotPreset?: 'amr-robot' | 'server-rack' | 'custom';
  hotspotPins?: HotspotPin[];
  // sorting
  categoryALabel?: string;
  categoryBLabel?: string;
  sortingItems?: SortingItem[];
  // scenario
  characterName?: string;
  characterRole?: string;
  situation?: string;
  choices?: ScenarioChoice[];
  // quiz
  passingScorePct?: number;
  questions?: QuizQuestion[];
  // code_lab
  codeLanguage?: 'javascript' | 'html' | 'python-sim';
  starterCode?: string;
  expectedHint?: string;
  // sop_gate
  severity?: 'DANGER' | 'WARNING' | 'CAUTION';
  gateStatement?: string;
  acknowledgementLabel?: string;
}

export interface CourseLesson {
  id: string;
  section: string;
  title: string;
  durationMins: number;
  lockedByVariable?: boolean;
  unlockRequirement?: string;
  blocks: CourseBlock[];
}

export interface CourseVariable {
  id: string;
  name: string;
  type: 'number' | 'boolean' | 'string';
  initialValue: string;
  description: string;
}

export interface CourseDocument {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  category: string;
  author: string;
  accentColor: string;
  darkColor: string;
  passingScorePct: number;
  enableCertificate: boolean;
  scormVersion: '1.2' | '2004';
  variables: CourseVariable[];
  rules: CourseVariableRule[];
  lessons: CourseLesson[];
  updatedAt: string;
}

export interface LmsStatement {
  id: string;
  timestamp: string;
  protocol: 'SCORM 1.2' | 'SCORM 2004' | 'xAPI';
  verb: string;
  key: string;
  value: string;
}

export interface LearnerProgress {
  learnerName: string;
  completedLessons: Record<string, boolean>;
  completedBlocks: Record<string, boolean>;
  quizScores: Record<string, number>;
  xp: number;
  variableValues: Record<string, string>;
}

export interface UploadedScormPackage {
  id: string;
  name: string;
  manifestVersion: string;
  launchFile: string;
  fileCount: number;
  files: Record<string, string>; // path -> objectURL or inline text
  uploadedAt: string;
}
