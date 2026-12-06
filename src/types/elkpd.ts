export type AbilityTier = 'LOW' | 'MIDDLE' | 'HIGH';

export type MaharahKey = 'istima' | 'kalam' | 'qiraah' | 'kitabah';

export type DarsStepId =
  | 'tujuan'
  | 'materi'
  | 'mufradat'
  | 'istima'
  | 'kalam'
  | 'qiraah'
  | 'kitabah'
  | 'evaluasi'
  | 'rapor';

export type EvaluationStatus = 'BELUM DIMULAI' | 'PARSIAL' | 'SELESAI';

export type StudentGender = 'female' | 'male';

export interface StudentProfile {
  studentId: string;
  fullName: string;
  className: string;
  absenNumber: string;
  gender?: StudentGender; // Default 'female' to match syllabus muannats prompts; supports 'male'
  tier: AbilityTier | null;
  loginDate: string;
}

export interface RubricCriterionScore {
  name: string;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface StructuredKalamVocabHint {
  ar: string;
  id: string;
}

export interface StructuredKalamQuestion {
  number: 1 | 2 | 3 | 4;
  numberLabelAr: string; // e.g., السُّؤَالُ الْأَوَّلُ
  questionFemaleAr: string;
  questionMaleAr: string;
  translationId: string;
  // Tier-specific guidance
  guidanceByTier: Record<
    AbilityTier,
    {
      instructionId: string;
      sentenceTargetId: string;
      helperVocab?: StructuredKalamVocabHint[];
      sampleAnswerFemaleAr?: string;
      sampleAnswerMaleAr?: string;
      sampleAnswerId?: string;
    }
  >;
}

export interface StructuredKalamDarsSet {
  darsNumber: 1 | 2 | 3;
  themeAr: string;
  themeId: string;
  questions: [
    StructuredKalamQuestion,
    StructuredKalamQuestion,
    StructuredKalamQuestion,
    StructuredKalamQuestion,
  ];
}

export interface KalamRecordingItem {
  questionNumber: 1 | 2 | 3 | 4;
  questionAr: string;
  translationId: string;
  audioUrl: string;
  mimeType: string;
  durationSec: number;
  sizeBytes?: number;
}

export interface KalamFiveAspectScores {
  talaqah: number; // الطَّلَاقَةُ (1-20)
  nutq: number; // النُّطْقُ (1-20)
  mufradat: number; // الْمُفْرَدَاتُ (1-20)
  tarkib: number; // التَّرْكِيبُ (1-20)
  fahm: number; // فَهْمُ الْمَعْنَى (1-20)
}

export interface KalamTeacherGrade {
  aspects: KalamFiveAspectScores;
  totalScore: number; // 1-100
  notes: string;
  gradedAt: string;
  gradedBy?: string;
}

export interface KalamSubmissionRecord {
  id: string;
  studentId: string;
  fullName: string;
  className: string;
  absenNumber: string;
  gender: StudentGender;
  darsNumber: 1 | 2 | 3;
  tier: AbilityTier;
  context: 'latihan' | 'evaluasi';
  attemptNumber: number;
  submittedAt: string;
  status: 'MENUNGGU_PENILAIAN' | 'SUDAH_DINILAI';
  recordings: KalamRecordingItem[];
  teacherGrade: KalamTeacherGrade | null;
}

export interface KalamExchangeLog {
  turnNumber: number;
  aiPromptAr: string;
  studentTranscriptAr: string;
  aiCorrectionId?: string;
  aiReplyAr: string;
  aiReplyId?: string;
  taskTitle?: string;
  durationSec?: number;
}

export interface KitabahSubmissionLog {
  taskId: string;
  promptLabel: string;
  studentTextAr: string;
  feedbackId: string;
  score?: number;
}

export interface MaharahActivityResult {
  completed: boolean;
  isPartial?: boolean;
  pendingTeacherGrade?: boolean;
  kalamSubmissionId?: string;
  kalamAttemptNumber?: number;
  score: number; // 0-100 (0 when pendingTeacherGrade is true)
  latihan1Score?: number;
  latihan2Score?: number;
  strengthsId?: string;
  improvementsId?: string;
  rubric?: RubricCriterionScore[];
  details?: string;
  kalamLogs?: KalamExchangeLog[];
  kitabahLogs?: KitabahSubmissionLog[];
  completedAt: string;
}

export interface EvaluationQuestionReview {
  questionNumber: number;
  maharah: MaharahKey;
  prompt: string;
  studentAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  isAnswered: boolean;
  explanation: string;
}

export interface EvaluationAttemptSnapshot {
  attemptNumber: number;
  savedAt: string;
  status: EvaluationStatus;
  istimaScore: number;
  qiraahScore: number;
  kalamScore: number;
  kitabahScore: number;
  overallScore: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  totalObjective: number;
}

export interface EvaluasiKalamEvaluation {
  overallScore: number;
  rubric: RubricCriterionScore[];
  strengthsId: string;
  improvementsId: string;
  exchanges: KalamExchangeLog[];
  isPartial?: boolean;
}

export interface EvaluationResult {
  completed: boolean;
  status: EvaluationStatus;
  attemptNumber: number;
  istimaScore: number;
  qiraahScore: number;
  kalamScore: number;
  kitabahScore: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  answeredCount: number;
  totalObjective: number;
  score: number; // Overall evaluation score (0-100)
  userAnswers: Record<string, string>;
  kalamResponses?: Record<string, { transcript: string; score: number; durationSec?: number }>;
  kalamEvaluation?: EvaluasiKalamEvaluation;
  kalamPendingTeacherGrade?: boolean;
  kalamSubmissionId?: string;
  kitabahResponses?: Record<string, { textAr: string; score: number; feedback: string }>;
  reviews?: EvaluationQuestionReview[];
  attemptHistory?: EvaluationAttemptSnapshot[];
  completedAt: string;
}

export interface DarsProgressRecord {
  darsNumber: number;
  darsTitleAr: string;
  darsTitleId: string;
  visitedSteps: DarsStepId[];
  maharah: {
    istima?: MaharahActivityResult;
    kalam?: MaharahActivityResult;
    qiraah?: MaharahActivityResult;
    kitabah?: MaharahActivityResult;
  };
  mahfudzatCompleted: boolean;
  evaluation?: EvaluationResult;
  finalScore: number;
  predicate: string;
  status: 'BELUM DIMULAI' | 'SEDANG BERLANGSUNG' | 'PARSIAL' | 'SELESAI';
  attemptNumber?: number;
  savedToSpreadsheet: boolean;
  savedMode?: 'spreadsheet' | 'local';
  savedAt?: string;
}

export interface VocabItem {
  ar: string;
  translit: string;
  id: string;
  iconKey: string;
}

export interface GrammarPoint {
  title: string;
  explanation: string;
  examples: Array<{ ar: string; id: string }>;
}

export type VocabIllustrationKey =
  | 'student_boy'
  | 'student_girl'
  | 'teacher'
  | 'principal'
  | 'doctor'
  | 'librarian'
  | 'security_guard'
  | 'school_building'
  | 'house'
  | 'family'
  | 'friends'
  | 'storybook'
  | 'classroom'
  | 'library'
  | 'mosque'
  | 'canteen'
  | 'sports_field'
  | 'science_lab'
  | 'computer_lab'
  | 'garden'
  | 'auditorium'
  | 'clinic_uks'
  | 'bathroom'
  | 'parking_area'
  | 'backpack'
  | 'textbook'
  | 'notebook'
  | 'fountain_pen'
  | 'pencil'
  | 'ruler'
  | 'eraser'
  | 'pencil_case'
  | 'whiteboard'
  | 'dictionary'
  | 'wall_clock'
  | 'compass_math'
  | 'scissors'
  | 'sharpener'
  | 'map_atlas';

export interface IstimaAudioQuestion {
  id: string;
  number: number;
  audioTextAr: string; // Self-contained spoken Arabic statement + spoken Arabic question; NEVER displayed to student
  questionAr?: string; // Optional internal metadata only; NEVER rendered in UI
  optionsAr: Array<{ id: 'a' | 'b' | 'c'; textAr: string; iconKey?: string }>; // 3 pure Arabic options ONLY
  correctOptionId: 'a' | 'b' | 'c';
  explanationId: string; // Shown ONLY in post-submit review
}

export interface IstimaContent {
  objectiveAr: string;
  objectiveId: string;
  instruction: string;
  // HIGH tier keeps optional 6-turn hiwar between 2 speakers above its 5 audio questions
  hiwar?: {
    titleAr: string;
    titleId: string;
    speaker1Name: string;
    speaker2Name: string;
    turns: Array<{ speaker: 1 | 2; nameAr: string; textAr: string }>;
  };
  questions: IstimaAudioQuestion[]; // 5 pure-listening questions per tier
}

export interface KalamAiConversationConfig {
  titleAr: string;
  titleId: string;
  themeAr: string;
  themeId: string;
  instruction: string;
  openingAiPromptAr: string;
  openingAiPromptId: string;
  topicContextForAi: string;
  helperVocabAr?: string[];
  samplePhrasesAr?: string[];
  maxTurns: number; // 4 or 5 turns
}

export interface KalamContent {
  objectiveAr: string;
  objectiveId: string;
  instruction: string;
  scenarioTitle: string;
  themeAr: string;
  themeId: string;
  openingAiPromptAr: string;
  openingAiPromptId: string;
  topicContextForAi: string;
  helperVocabAr?: string[];
  samplePhrasesAr?: string[];
  maxStudentTurns: number; // 4 or 5 turns
}

export interface QiraahMcqQuestion {
  id: string;
  number: number; // 1..5
  questionAr: string;
  optionsAr: [
    { id: 'a'; textAr: string },
    { id: 'b'; textAr: string },
    { id: 'c'; textAr: string }
  ];
  correctOptionId: 'a' | 'b' | 'c';
  explanationId: string;
}

export interface QiraahImageMatchQuestion {
  id: string;
  number: number; // 1..3
  imageKey: VocabIllustrationKey;
  optionsAr: [
    { id: 'a'; textAr: string },
    { id: 'b'; textAr: string },
    { id: 'c'; textAr: string }
  ];
  correctOptionId: 'a' | 'b' | 'c';
  explanationId: string;
}

export interface QiraahPassage {
  id: string;
  titleAr: string;
  titleId: string;
  paragraphAr: string; // STRICTLY ONE coherent Arabic paragraph with full harakat, NO audio
}

export interface QiraahContent {
  objectiveAr: string;
  objectiveId: string;
  instruction: string;
  passage: QiraahPassage; // ONLY 1 single-paragraph reading passage (no audio)
  mcqQuestions: QiraahMcqQuestion[]; // EXACTLY 5 Arabic MCQs (أ، ب، ج)
  imageMatchQuestions: QiraahImageMatchQuestion[]; // EXACTLY 3 concrete image-to-mufradat questions (أ، ب، ج)
}

export interface KitabahBlankSegment {
  beforeAr?: string;
  afterAr?: string;
  blankLabel?: string;
}

export interface KitabahTask {
  id: string;
  mode: 'picture-guided' | 'stimulus-compose' | 'picture-productive';
  instruction: string;
  imageUrl?: string;
  imageCaption?: string;
  // Clean structured blank template so RTL dots never collide with Arabic letters/harakat
  blankPrompt?: KitabahBlankSegment;
  helperVocabAr?: string[];
  structureHint?: string;
  exampleAr?: string;
  expectedAnswersAr?: string[];
  minSentencesHint?: string;
  rubricTopic: string;
}

export interface KitabahContent {
  objectiveAr: string;
  objectiveId: string;
  instruction: string;
  tasks: KitabahTask[];
}

export interface MahfudzatContent {
  ar: string;
  id: string;
  moral: string;
}

export interface EvaluasiIstimaMcq {
  id: string;
  number: number; // 1..10
  audioPromptAr: string; // Self-contained spoken Arabic statement + spoken Arabic question; NEVER displayed
  questionAr?: string; // Optional internal metadata only; NEVER rendered in UI
  options: [
    { id: 'a'; textAr: string },
    { id: 'b'; textAr: string },
    { id: 'c'; textAr: string }
  ]; // Pure Arabic options ONLY
  correctAnswer: 'a' | 'b' | 'c';
  explanation: string; // Shown ONLY in post-save review
}

export interface EvaluasiContent {
  istimaQuestions: EvaluasiIstimaMcq[]; // Always 10 audio-only MCQs (أ، ب، ج)
  qiraah: QiraahContent; // 1 single paragraph (no audio) + 5 MCQs + 3 image-matching
  kalam: KalamAiConversationConfig; // 1 real interactive AI conversation (4-5 turns)
  kitabahTasks: KitabahTask[]; // Lightweight contextual writing tasks
}

export interface TierDarsContent {
  objectivesPerMaharah: Record<MaharahKey, string>;
  materiTitle: string;
  materiSummary: string;
  grammar: GrammarPoint;
  vocab: VocabItem[];
  istima: IstimaContent;
  kalam: KalamContent;
  qiraah: QiraahContent;
  kitabah: KitabahContent;
  evaluasi: EvaluasiContent;
}

export interface DarsDefinition {
  darsNumber: number;
  titleAr: string;
  titleId: string;
  subtitle: string;
  imageUrl: string;
  mahfudzat: MahfudzatContent;
  tiers: Record<AbilityTier, TierDarsContent>;
}
