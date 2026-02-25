export interface Vocabulary {
  id: number;
  korean: string;
  english: string;
  pronunciation?: string;
  examples: string[];
  image_url?: string;
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  category: string;
  created_at: string;
  updated_at: string;
}

export interface VocabularyResponse {
  id: number;
  korean: string;
  english: string;
  pronunciation?: string;
  examples: string[];
  image_url?: string;
  difficulty_level: string;
  category: string;
  created_at: string;
  updated_at: string;
}

export interface VocabularyListResponse {
  items: Vocabulary[];
  total: number;
  skip: number;
  limit: number;
}

export interface VocabularySearchParams {
  skip?: number;
  limit?: number;
  search?: string;
  category?: string;
  difficulty_level?: string;
}
