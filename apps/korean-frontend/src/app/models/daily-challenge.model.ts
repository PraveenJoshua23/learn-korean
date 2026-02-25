import { VocabularyResponse } from './vocabulary.model';
import { GrammarResponse } from './grammar.model';

export interface UserDailyChallengeProgress {
  id: number;
  completed_vocabulary: number[];
  completed_grammar: boolean;
  completed_chat: boolean;
  is_completed: boolean;
  completed_at?: string;
}

export interface DailyChallenge {
  id: number;
  challenge_date: string;
  vocabulary_words: VocabularyResponse[];
  grammar_question: GrammarResponse;
  ai_chat_prompt: string;
  progress?: UserDailyChallengeProgress;
}

export interface DailyChallengeProgressUpdate {
  vocabulary_id?: number;
  grammar_completed?: boolean;
  chat_completed?: boolean;
}

export interface DailyChallengeProgressResponse {
  message: string;
  is_completed: boolean;
  completed_vocabulary: number;
  total_vocabulary: number;
  completed_grammar: boolean;
  completed_chat: boolean;
}