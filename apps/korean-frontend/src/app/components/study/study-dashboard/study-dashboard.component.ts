import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FSRSService } from '../../../services/fsrs.service';
import { 
  ContentType, 
  SessionType, 
  StudyStats, 
  DeckStats,
  StartStudySessionRequest,
  GRADE_BUTTONS,
  getContentTypeLabel,
  formatInterval
} from '../../../models/fsrs.model';

@Component({
  selector: 'app-study-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Header -->
        <div class="mb-8">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">
            Study Dashboard
          </h1>
          <p class="text-gray-600">
            Track your progress and start spaced repetition sessions
          </p>
        </div>

        <!-- Quick Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <!-- Due Today -->
          <div class="bg-white rounded-xl shadow-md p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Due Today</p>
                <p class="text-3xl font-bold text-red-600">{{ quickStats()?.due_today || 0 }}</p>
              </div>
              <div class="bg-red-100 p-3 rounded-full">
                <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
            </div>
            <p class="text-sm text-gray-500 mt-2">Cards ready for review</p>
          </div>

          <!-- New Available -->
          <div class="bg-white rounded-xl shadow-md p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">New Available</p>
                <p class="text-3xl font-bold text-blue-600">{{ quickStats()?.new_available || 0 }}</p>
              </div>
              <div class="bg-blue-100 p-3 rounded-full">
                <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                </svg>
              </div>
            </div>
            <p class="text-sm text-gray-500 mt-2">New cards to learn</p>
          </div>

          <!-- Study Streak -->
          <div class="bg-white rounded-xl shadow-md p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Study Streak</p>
                <p class="text-3xl font-bold text-green-600">{{ quickStats()?.study_streak || 0 }}</p>
              </div>
              <div class="bg-green-100 p-3 rounded-full">
                <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                </svg>
              </div>
            </div>
            <p class="text-sm text-gray-500 mt-2">Days in a row</p>
          </div>
        </div>

        <!-- Study Sessions -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <!-- Vocabulary Study -->
          <div class="bg-white rounded-xl shadow-md overflow-hidden">
            <div class="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
              <h3 class="text-xl font-semibold text-white">Vocabulary Study</h3>
              <p class="text-blue-100">Master Korean words with spaced repetition</p>
            </div>
            
            <div class="p-6">
              @if (studyStats()) {
                <div class="grid grid-cols-2 gap-4 mb-6">
                  <div class="text-center">
                    <p class="text-2xl font-bold text-gray-900">{{ vocabularyStats()?.total_cards || 0 }}</p>
                    <p class="text-sm text-gray-600">Total Cards</p>
                  </div>
                  <div class="text-center">
                    <p class="text-2xl font-bold text-blue-600">{{ studyStats()?.due_cards || 0 }}</p>
                    <p class="text-sm text-gray-600">Due Now</p>
                  </div>
                </div>
              }
              
              <!-- Study Session Options -->
              <div class="space-y-3">
                <button
                  (click)="startStudySession('vocabulary', 'review')"
                  class="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-all duration-200 flex items-center justify-center"
                  [disabled]="isStartingSession()"
                >
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1a3 3 0 100-6H9v6zm8-6h1a3 3 0 110 6h-1V4z"/>
                  </svg>
                  Review Session
                </button>
                
                <button
                  (click)="startStudySession('vocabulary', 'new')"
                  class="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-all duration-200 flex items-center justify-center"
                  [disabled]="isStartingSession()"
                >
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                  </svg>
                  Learn New Words
                </button>
                
                <button
                  (click)="startStudySession('vocabulary', 'mixed')"
                  class="w-full bg-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-purple-700 transition-all duration-200 flex items-center justify-center"
                  [disabled]="isStartingSession()"
                >
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
                  </svg>
                  Mixed Session
                </button>
              </div>
            </div>
          </div>

          <!-- Grammar Study -->
          <div class="bg-white rounded-xl shadow-md overflow-hidden">
            <div class="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4">
              <h3 class="text-xl font-semibold text-white">Grammar Study</h3>
              <p class="text-purple-100">Learn Korean grammar patterns effectively</p>
            </div>
            
            <div class="p-6">
              @if (studyStats()) {
                <div class="grid grid-cols-2 gap-4 mb-6">
                  <div class="text-center">
                    <p class="text-2xl font-bold text-gray-900">{{ grammarStats()?.total_cards || 0 }}</p>
                    <p class="text-sm text-gray-600">Total Cards</p>
                  </div>
                  <div class="text-center">
                    <p class="text-2xl font-bold text-purple-600">{{ studyStats()?.due_cards || 0 }}</p>
                    <p class="text-sm text-gray-600">Due Now</p>
                  </div>
                </div>
              }
              
              <!-- Study Session Options -->
              <div class="space-y-3">
                <button
                  (click)="startStudySession('grammar', 'review')"
                  class="w-full bg-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-purple-700 transition-all duration-200 flex items-center justify-center"
                  [disabled]="isStartingSession()"
                >
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                  Review Session
                </button>
                
                <button
                  (click)="startStudySession('grammar', 'new')"
                  class="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-all duration-200 flex items-center justify-center"
                  [disabled]="isStartingSession()"
                >
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                  </svg>
                  Learn New Grammar
                </button>
                
                <button
                  (click)="startStudySession('grammar', 'mixed')"
                  class="w-full bg-orange-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-orange-700 transition-all duration-200 flex items-center justify-center"
                  [disabled]="isStartingSession()"
                >
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
                  </svg>
                  Mixed Session
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Study Statistics -->
        @if (studyStats()) {
          <div class="bg-white rounded-xl shadow-md p-6">
            <h3 class="text-xl font-semibold text-gray-900 mb-6">Study Statistics</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div class="text-center">
                <p class="text-3xl font-bold text-blue-600">{{ studyStats()?.retention_rate | number:'1.1-1' }}%</p>
                <p class="text-sm text-gray-600">Retention Rate</p>
              </div>
              
              <div class="text-center">
                <p class="text-3xl font-bold text-green-600">{{ studyStats()?.cards_per_day | number:'1.0-0' }}</p>
                <p class="text-sm text-gray-600">Cards/Day</p>
              </div>
              
              <div class="text-center">
                <p class="text-3xl font-bold text-purple-600">{{ studyStats()?.total_study_time || 0 }}</p>
                <p class="text-sm text-gray-600">Minutes Studied</p>
              </div>
              
              <div class="text-center">
                <p class="text-3xl font-bold text-orange-600">{{ studyStats()?.average_session_length || 0 }}</p>
                <p class="text-sm text-gray-600">Avg Session (min)</p>
              </div>
            </div>
          </div>
        }

        <!-- Loading State -->
        @if (isLoading()) {
          <div class="text-center py-12">
            <svg class="animate-spin h-8 w-8 text-primary-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p class="text-gray-600">Loading study data...</p>
          </div>
        }
      </div>
    </div>
  `
})
export class StudyDashboardComponent implements OnInit {
  private fsrsService = inject(FSRSService);
  private router = inject(Router);

  // Signals
  isLoading = signal(true);
  startingSession = signal(false);
  studyStats = signal<StudyStats | null>(null);
  vocabularyStats = signal<DeckStats | null>(null);
  grammarStats = signal<DeckStats | null>(null);
  quickStats = signal<{due_today: number, new_available: number, study_streak: number} | null>(null);

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    this.isLoading.set(true);

    // Load comprehensive stats
    this.fsrsService.getStudyStats().subscribe({
      next: (response) => {
        this.studyStats.set(response.overall_stats);
        this.vocabularyStats.set(response.vocabulary_stats);
        this.grammarStats.set(response.grammar_stats);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading study stats:', error);
        this.isLoading.set(false);
      }
    });

    // Load quick stats for widgets
    this.fsrsService.getQuickStats().subscribe({
      next: (stats) => {
        this.quickStats.set(stats);
      },
      error: (error) => {
        console.error('Error loading quick stats:', error);
      }
    });
  }

  startStudySession(contentType: string, sessionType: string): void {
    this.startingSession.set(true);

    const request: StartStudySessionRequest = {
      content_type: contentType as ContentType,
      session_type: sessionType as SessionType,
      max_new_cards: 10,
      max_review_cards: 50
    };

    this.fsrsService.startStudySession(request).subscribe({
      next: (response) => {
        this.startingSession.set(false);
        
        if (response.cards.length === 0) {
          alert('No cards available for study at this time. Try adjusting your settings or adding more content.');
          return;
        }

        // Navigate to study session
        this.router.navigate(['/study/session'], {
          queryParams: { 
            content_type: contentType, 
            session_type: sessionType 
          }
        });
      },
      error: (error) => {
        console.error('Error starting study session:', error);
        this.startingSession.set(false);
        alert('Failed to start study session. Please try again.');
      }
    });
  }

  isStartingSession(): boolean {
    return this.startingSession();
  }

  refreshStats(): void {
    this.loadDashboardData();
  }
}