/**
 * FSRS (Free Spaced Repetition Scheduler) Models
 * TypeScript interfaces for the spaced repetition system
 */

export enum CardState {
  NEW = 'new',
  LEARNING = 'learning', 
  REVIEW = 'review',
  RELEARNING = 'relearning'
}

export enum Grade {
  AGAIN = 1,    // Failed recall - red button
  HARD = 2,     // Difficult recall - orange button  
  GOOD = 3,     // Normal recall - green button
  EASY = 4      // Easy recall - blue button
}

export enum ContentType {
  VOCABULARY = 'vocabulary',
  GRAMMAR = 'grammar'
}

export enum SessionType {
  NEW = 'new',           // Learning new cards
  REVIEW = 'review',     // Reviewing due cards
  MIXED = 'mixed',       // Mix of new and review
  CRAM = 'cram'         // Intensive review session
}

export interface FSRSCard {
  id?: number;
  user_id: number;
  content_type: ContentType;
  content_id: number;
  
  // FSRS Core Parameters
  stability: number;        // Memory strength in days
  difficulty: number;       // Intrinsic difficulty (0-10)
  retrievability: number;   // Current recall probability (0-1)
  
  // Card State
  state: CardState;
  due_date: string;         // ISO date string
  last_review?: string;     // ISO date string
  
  // Scheduling Info
  interval_days: number;
  review_count: number;
  lapse_count: number;      // Number of times forgotten
  
  // Metadata
  created_at?: string;
  updated_at?: string;
}

export interface ReviewResult {
  grade: Grade;
  response_time_ms?: number;
  review_date?: string;     // ISO date string
}

export interface StudyCard {
  fsrs_card: FSRSCard;
  content: VocabularyCard | GrammarCard;
}

export interface VocabularyCard {
  id: number;
  korean: string;
  english: string;
  pronunciation?: string;
  examples: string[];
  category: string;
  difficulty_level: string | number;
}

export interface GrammarCard {
  id: number;
  title: string;
  explanation: string;
  examples: string[];
  category: string;
  difficulty_level: string | number;
}

export interface StudySession {
  id?: number;
  user_id: number;
  content_type: ContentType;
  
  // Session Info
  session_type: SessionType;
  started_at: string;       // ISO date string
  ended_at?: string;        // ISO date string
  duration_seconds?: number;
  
  // Session Stats
  cards_reviewed: number;
  cards_learned: number;    // New cards that graduated
  cards_relearned: number;  // Cards that came out of relearning
  average_grade?: number;
  
  // Performance Metrics
  total_response_time_ms?: number;
  average_response_time_ms?: number;
}

export interface FSRSPreferences {
  id?: number;
  user_id: number;
  
  // Daily Limits
  new_cards_per_day: number;
  max_reviews_per_day: number;
  
  // Algorithm Parameters
  initial_stability: number;
  learning_steps: string;      // Comma-separated minutes
  graduating_interval: number; // Days
  easy_interval: number;       // Days
  
  // Study Preferences
  preferred_study_time?: string;  // HH:MM format
  reminder_enabled: boolean;
  auto_advance: boolean;
  
  // Algorithm Weights
  w_stability_growth: number;
  w_difficulty_decay: number;
  
  created_at?: string;
  updated_at?: string;
}

export interface StudyStats {
  total_cards: number;
  due_cards: number;
  new_cards: number;
  learning_cards: number;
  review_cards: number;
  
  // Performance metrics
  retention_rate: number;      // Percentage of successful reviews
  average_ease: number;        // Average difficulty
  cards_per_day: number;      // Average cards reviewed per day
  study_streak: number;       // Days of consecutive study
  
  // Time metrics
  total_study_time: number;    // Minutes
  average_session_length: number; // Minutes
  
  // Predictions
  cards_due_tomorrow: number;
  estimated_study_time: number; // Minutes for due cards
}

export interface DeckStats {
  content_type: ContentType;
  total_cards: number;
  mature_cards: number;        // Cards with interval > 21 days
  young_cards: number;         // Cards with interval <= 21 days
  unseen_cards: number;        // Cards never studied
  suspended_cards: number;     // Cards temporarily disabled
  
  retention_rate: number;
  average_interval: number;    // Days
}

// Request/Response interfaces for API
export interface StartStudySessionRequest {
  content_type: ContentType;
  session_type: SessionType;
  max_new_cards?: number;
  max_review_cards?: number;
  categories?: string[];       // Filter by specific categories
}

export interface StartStudySessionResponse {
  session: StudySession;
  cards: StudyCard[];
  stats: StudyStats;
}

export interface SubmitReviewRequest {
  session_id: number;
  card_id: number;
  grade: number;
  response_time_ms?: number;
}

export interface SubmitReviewResponse {
  updated_card: FSRSCard;
  next_card?: StudyCard;
  session_complete: boolean;
  session_stats?: StudySession;
}

export interface GetStatsResponse {
  overall_stats: StudyStats;
  vocabulary_stats: DeckStats;
  grammar_stats: DeckStats;
  recent_sessions: StudySession[];
}

// Grade button configuration for UI
export interface GradeButton {
  grade: Grade;
  label: string;
  description: string;
  color: string;
  shortcut: string;
}

export const GRADE_BUTTONS: GradeButton[] = [
  {
    grade: Grade.AGAIN,
    label: 'Again',
    description: 'Incorrect or very difficult',
    color: 'bg-red-600 hover:bg-red-700',
    shortcut: '1'
  },
  {
    grade: Grade.HARD,
    label: 'Hard',
    description: 'Correct with difficulty',
    color: 'bg-orange-600 hover:bg-orange-700',
    shortcut: '2'
  },
  {
    grade: Grade.GOOD,
    label: 'Good',
    description: 'Correct with some effort',
    color: 'bg-green-600 hover:bg-green-700',
    shortcut: '3'
  },
  {
    grade: Grade.EASY,
    label: 'Easy',
    description: 'Correct and easy',
    color: 'bg-blue-600 hover:bg-blue-700',
    shortcut: '4'
  }
];

// Utility functions
export function getGradeButton(grade: Grade): GradeButton {
  return GRADE_BUTTONS.find(button => button.grade === grade)!;
}

export function getCardStateLabel(state: CardState): string {
  switch (state) {
    case CardState.NEW:
      return 'New';
    case CardState.LEARNING:
      return 'Learning';
    case CardState.REVIEW:
      return 'Review';
    case CardState.RELEARNING:
      return 'Relearning';
    default:
      return 'Unknown';
  }
}

export function getContentTypeLabel(contentType: ContentType): string {
  switch (contentType) {
    case ContentType.VOCABULARY:
      return 'Vocabulary';
    case ContentType.GRAMMAR:
      return 'Grammar';
    default:
      return 'Unknown';
  }
}

export function formatInterval(days: number): string {
  if (days < 1) {
    return 'Less than a day';
  } else if (days === 1) {
    return '1 day';
  } else if (days < 30) {
    return `${days} days`;
  } else if (days < 365) {
    const months = Math.round(days / 30);
    return months === 1 ? '1 month' : `${months} months`;
  } else {
    const years = Math.round(days / 365);
    return years === 1 ? '1 year' : `${years} years`;
  }
}

export function calculateNextReviewTime(card: FSRSCard): string {
  const dueDate = new Date(card.due_date);
  const now = new Date();
  const diffMs = dueDate.getTime() - now.getTime();
  
  if (diffMs <= 0) {
    return 'Due now';
  }
  
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return formatInterval(diffDays);
}