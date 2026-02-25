export interface Milestone {
  days: number;
  emoji: string;
  name: string;
  description: string;
  achieved?: boolean;
  days_remaining?: number;
}

export interface MilestoneResponse {
  current_streak: number;
  longest_streak: number;
  achieved_milestones: Milestone[];
  next_milestone: Milestone | null;
  all_milestones: Milestone[];
}