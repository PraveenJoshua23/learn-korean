export interface Progress {
  id: number;
  user_id: number;
  content_type: 'vocabulary' | 'grammar';
  content_id: number;
  mastery_level: number;
  last_reviewed: string;
  created_at: string;
  updated_at: string;
}

export interface ProgressUpdate {
  content_type: 'vocabulary' | 'grammar';
  content_id: number;
  mastery_level: number;
}

export interface ProgressStats {
  total_vocabulary: number;
  mastered_vocabulary: number;
  total_grammar: number;
  mastered_grammar: number;
  overall_progress: number;
}

export interface StudySession {
  duration_minutes: number;
  session_date?: string;
}