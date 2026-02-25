export interface ChatMessage {
  id: number;
  user_id: number;
  message: string;
  response: string;
  timestamp: string;
  created_at: string;
}

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  id: number;
  message: string;
  response: string;
  timestamp: string;
}

export interface ChatHistoryResponse {
  messages: ChatMessage[];
  total: number;
  limit: number;
}