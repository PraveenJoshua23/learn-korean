Let me break down a comprehensive implementation plan:

FSRS Algorithm Overview

Core Concepts:

- Four card parameters: Stability (memory strength), Difficulty (intrinsic hardness), Retrievability
  (current recall probability), Last review time
- Memory states: New → Learning → Review → Relearning
- Grade system: 1=Again, 2=Hard, 3=Good, 4=Easy
- Dynamic intervals: Adjusts based on individual performance patterns

Implementation Plan

Phase 1: Database Schema Extensions

New Tables:
-- FSRS card data per user-vocabulary pair
fsrs_cards:

- id, user_id, vocabulary_id
- stability, difficulty, retrievability
- due_date, last_review, state (new/learning/review/relearning)
- interval, review_count, lapses

-- Review history for analytics and algorithm refinement
fsrs_reviews:

- id, user_id, vocabulary_id, review_date
- grade, response_time, previous_interval, new_interval
- previous_stability, new_stability

Phase 2: Core FSRS Engine

Algorithm Components:

1. Card Scheduler: Calculate next review dates based on performance
2. State Manager: Handle transitions between learning states
3. Parameter Updater: Adjust stability/difficulty based on reviews
4. Batch Processor: Handle study sessions with multiple cards

Phase 3: Frontend Components

New Study Interface:

1. Study Dashboard: Shows due cards, daily goals, streak tracking
2. Review Session: Card-based interface with grade buttons
3. Study Options: Choose difficulty levels, categories, session length
4. Analytics: Progress charts, retention rates, time-to-mastery

Phase 4: Integration with Existing Vocabulary System

Enhanced Vocabulary Components:

- Add "Study" buttons to category pages
- Integrate due card counters in navigation
- Convert existing "Mark as Learned" to proper FSRS grading
- Add review scheduling to vocabulary detail pages

Detailed Implementation Strategy

1. Study Session Flow

1. User starts study session
1. System fetches due cards (sorted by priority)
1. Present card: Korean word → User recalls → Show English
1. User grades recall quality (Again/Hard/Good/Easy)
1. FSRS calculates next review date
1. Repeat until session complete
1. Show session summary and schedule next session

1. FSRS Core Algorithm Integration

interface FSRSCard {
stability: number; // Memory strength (days)
difficulty: number; // Intrinsic difficulty (0-10)
retrievability: number; // Current recall probability (0-1)
state: 'new' | 'learning' | 'review' | 'relearning';
dueDate: Date;
interval: number; // Days until next review
}

interface ReviewResult {
grade: 1 | 2 | 3 | 4; // Again/Hard/Good/Easy
responseTime: number; // Milliseconds
reviewDate: Date;
}

3. Smart Study Modes

- New Cards: Introduce vocabulary at optimal pace
- Due Reviews: Focus on cards ready for review
- Weak Cards: Target frequently failed vocabulary
- Category Focus: Study specific categories (food, travel, etc.)
- Mixed Mode: Balanced combination

4. Gamification & Motivation

- Daily Streaks: Consecutive days of study
- Mastery Levels: Track vocabulary maturation
- Study Goals: Daily card targets
- Progress Visualization: Retention curves, learning velocity

Technical Implementation Approach

Backend API Endpoints

POST /api/fsrs/session/start - Initialize study session
GET /api/fsrs/cards/due - Fetch cards ready for review
POST /api/fsrs/cards/review - Submit review and update intervals
GET /api/fsrs/analytics - Progress and performance data

Frontend Component Structure

components/
├── study/
│ ├── study-dashboard.component.ts
│ ├── review-session.component.ts
│ ├── card-interface.component.ts
│ └── study-analytics.component.ts
├── vocabulary/
│ ├── [existing components] + FSRS integration
│ └── vocabulary-scheduler.component.ts

Benefits of This Implementation

1. Scientific Learning: Research-backed spaced repetition
2. Personalized: Adapts to individual learning patterns
3. Efficient: Optimal review timing minimizes study time
4. Retention: Significantly better long-term memory retention
5. Analytics: Detailed insights into learning progress

Implementation Priority

Phase 1 (MVP): Basic FSRS with simple review interface
Phase 2: Enhanced analytics and study modes
Phase 3: Advanced features (prediction, optimization)
Phase 4: Mobile app integration and notifications

This would transform the vocabulary section from simple progress tracking to a sophisticated,
scientifically-optimized learning system. The FSRS algorithm would ensure users review vocabulary at
optimal intervals for maximum retention with minimum effort.
