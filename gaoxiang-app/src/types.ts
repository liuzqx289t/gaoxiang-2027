export type AppTab =
  | 'dashboard'
  | 'chapters'
  | 'memory'
  | 'quiz'
  | 'calc'
  | 'cases'
  | 'essay';

export interface DailyTaskBlock {
  id: string;
  label: string;
  minutes: number;
  title: string;
  detail: string;
  targetTab: AppTab;
  targetFilter?: string;
  materialPending?: boolean; // 对应专项资料（计算/案例/论文等）筹备中，当前引导先学对应精讲
}

export interface StudyWeekPlan {
  week: number;
  phase: 1 | 2 | 3 | 4 | 5;
  phaseName: string;
  dateRange: string;
  title: string;
  goal: string;
  isHoliday?: boolean;
  isMilestone?: string;
  dailyTemplate: {
    dayOffset: number; // 1..7
    dayName: string;
    focus: string;
    blocks: DailyTaskBlock[];
  }[];
}

export interface ChapterKeyPoint {
  title: string;
  content: string;
  examTip?: string;
}

export interface LessonComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface LessonMiniQuiz {
  id?: string;
  question: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation: string;
  source: string; // 题目来源出处（必填，如实标注真题年份回忆或第4版教材/高频同源）
  knowledgePoint?: string; // 对应本节重点知识点标签
}

export interface GuidePoint {
  /** 永久标识，首次取自原位置。移动时保留，不重算、不复用。 */
  pointId: string;
  title: string;
  guide: number;
  end?: number;
  book: string;
  text: string;
  rows?: [label: string, detail: string, exam?: string][];
  group?: string;
  exam?: string;
  stars?: number;
  memory?: string;
  formula?: string;
  note?: string;
  supplement?: boolean;
  audit?: string;
}

export interface ChapterLessonSection {
  introduction?: GuidePoint[];
  id: string;
  sectionNo: number;
  title: string;
  readMinutes: number;
  learningGoal: string;
  paragraphs: {
    heading: string;
    body: string;
    points?: GuidePoint[];
    explanations?: string[];
    bullets?: string[];
  }[];
  table?: LessonComparisonTable;
  storyCase?: {
    title: string;
    scenario: string;
    takeaway: string;
  };
  miniQuiz?: LessonMiniQuiz;
  miniQuizzes?: LessonMiniQuiz[];
}

export interface ChapterGuide {
  id: number;
  part: string;
  title: string;
  priority: 'P0' | 'P1' | 'P2';
  stars: 1 | 2 | 3 | 4 | 5;
  estimatedScore: string;
  studyMinutes: number;
  analogy: string; // 零基础白话类比
  summary: string;
  keyPoints: ChapterKeyPoint[];
  mnemonic: string;
  pitfalls: string[];
  relatedDomain?: string;
}

export type ProcessGroup = '启动' | '规划' | '执行' | '监控' | '收尾';

export interface ManagementProcess {
  id: string;
  area: string;
  areaShort: string;
  group: ProcessGroup;
  name: string;
  plainMeaning: string;
  keyInputs: string[];
  keyTools: string[];
  keyOutputs: string[];
  examTrap: string;
}

export interface PerformanceDomain {
  id: string;
  name: string;
  subtitle: string;
  analogy: string;
  expectedOutcomes: string[];
  keyPoints: string[];
  checkMethods: string[];
  synergyDomains: string[];
  essayAngle: string;
}

export interface ProjectPrinciple {
  id: number;
  name: string;
  plainMeaning: string;
  keyword: string;
}

export interface FlashcardItem {
  id: string;
  chapterIds: number[]; // 关联章节号，用于“默认只复习已学章节”筛选
  category:
    | '基础与标准'
    | '核心辨析与ITTO'
    | '49过程口诀'
    | '八大绩效域'
    | '公式与计算'
    | '法律法规红线'
    | '专业英语';
  front: string;
  subFront?: string;
  back: string;
  tip?: string;
  source: string; // 知识点/考题来源出处
}

export interface QuizQuestion {
  id: string;
  chapterId: number;
  category:
    | '信息化与IT技术'
    | '治理工程与标准'
    | '项目管理基础与整合'
    | '范围进度成本'
    | '质量资源沟通干系人'
    | '风险采购配置高级'
    | '八大绩效域与12原则'
    | '计算与运筹学'
    | '法律法规与标准'
    | '专业英语';
  difficulty: '基础' | '进阶' | '高频真题';
  source: string; // e.g. '2026年5月真题回忆' | '2025年5月真题回忆' | '2024年5月真题回忆' | '2023年11月真题回忆' | '2023年5月真题' | '2022年11月真题' | '2021年11月真题' | '2021年5月真题' | '历年高频真题同源'
  examSession?: string;
  image: string;
  section: number;
  blank?: number;
  stem: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation: string;
  memoryHook?: string;
}

export interface CalculationDrill {
  id: string;
  type: '挣值管理(EVM)' | '关键路径与赶工(CPM)' | '三点估算(PERT)' | '运筹学与经济评估';
  title: string;
  source: string;
  difficulty: '必考送分' | '高分进阶';
  scenario: string;
  questions: string[];
  hints: string[];
  stepByStepSolution: string[];
  scoringPoints: string[];
}

export interface CaseDrill {
  id: string;
  topic: string;
  title: string;
  yearTag: string;
  source: string; // 案例真题或改编来源出处
  scenario: string;
  questions: {
    q: string;
    points: number;
    keywords: string[];
    referenceAnswer: string;
  }[];
}

export interface EssayProjectTemplate {
  id: string;
  badge: string;
  name: string;
  industry: string;
  budget: string;
  duration: string;
  teamSize: string;
  role: string;
  techStack: string;
  businessBackground: string;
  deliverables: string[];
  keyMetrics: string[];
  bestForTopics: string[];
  readyIntroParagraph: string;
}

export interface EssayTopicGuide {
  id: string;
  title: string;
  tag: '2024-2026真题还原' | '2027高频预测' | '八大绩效域核心';
  source: string; // 论文真题年份回忆或预测来源出处
  recommendedProjectId: string;
  subQuestions: string[];
  wordDistribution: { section: string; words: string; focus: string }[];
  mustUseTools: string[];
  conflictAndSolution: string;
  modelParagraph: string;
}

export interface SavedEssayDraft {
  topicId: string;
  title: string;
  content: string;
  updatedAt: string;
  wordCount: number;
}

export interface MockExamRecord {
  id: string;
  date: string;
  score: number;
  total: number;
  passed: boolean;
  durationSec: number;
}

export interface FlashcardSrsRecord {
  nextReviewAt: number; // epoch ms
  intervalDays: number;
  ease: number;
  reps: number;
  lastStatus: 'mastered' | 'fuzzy' | 'hard';
}

export interface StudyProgressState {
  startDate: string; // YYYY-MM-DD
  examDate: string; // YYYY-MM-DD
  completedTaskIds: string[];
  completedChapterIds: number[];
  completedLessonIds: string[];
  lessonNotes: Record<string, string>;
  answeredQuestions: Record<string, { selected: number; correct: boolean; due?: number; attempts?: number; streak?: number }>;
  wrongQuestionIds: string[];
  favoriteQuestionIds: string[];
  flashcardMastery: Record<string, 'mastered' | 'fuzzy' | 'hard'>;
  flashcardSrs: Record<string, FlashcardSrsRecord>;
  completedCalcIds: string[];
  completedCaseIds: string[];
  essayDrafts: Record<string, SavedEssayDraft>;
  mockRecords: MockExamRecord[];
  studyMinutesLog: Record<string, number>; // YYYY-MM-DD -> minutes
  darkMode: boolean;
}
