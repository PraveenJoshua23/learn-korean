export interface User {
  id?: number;
  email: string;
  is_premium: boolean;
  is_admin: boolean;
  current_streak: number;
  longest_streak: number;
  total_study_time: number;
  created_at?: string;
  
  // Profile fields
  display_name?: string;
  bio?: string;
  profile_picture_url?: string;
  phone_number?: string;
  birth_date?: string;
  country?: string;
  city?: string;
  
  // Learning preferences
  learning_level: string;
  daily_goal_minutes: number;
  preferred_study_time?: string;
  notification_enabled: boolean;
  email_notifications: boolean;
  
  // Billing information
  billing_address?: string;
  subscription_type: string;
  subscription_expires_at?: string;
}

export interface AuthRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirm_password?: string;
}

export interface UserProfileUpdate {
  display_name?: string;
  bio?: string;
  phone_number?: string;
  birth_date?: string;
  country?: string;
  city?: string;
}

export interface UserPreferencesUpdate {
  learning_level?: string;
  daily_goal_minutes?: number;
  preferred_study_time?: string;
  notification_enabled?: boolean;
  email_notifications?: boolean;
}

export interface UserBillingUpdate {
  billing_address?: string;
}

export interface UserPasswordChange {
  current_password: string;
  new_password: string;
  confirm_password: string;
}