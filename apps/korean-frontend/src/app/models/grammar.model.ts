export interface Grammar {
  id: number;
  title: string;
  explanation: string;
  examples: string[];
  category: 'particles' | 'verb_conjugation' | 'sentence_structure';
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  created_at: string;
  updated_at: string;
}

export interface GrammarResponse {
  id: number;
  title: string;
  category: string;
  explanation: string;
  examples: string[];
  difficulty_level: string;
  created_at: string;
  updated_at: string;
}

export interface GrammarListResponse {
  items: Grammar[];
  total: number;
}

export interface GrammarSearchParams {
  category?: string;
  difficulty_level?: string;
}