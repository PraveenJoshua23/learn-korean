import { Component, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { UserPreferencesUpdate } from '../../models/user.model';

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div class="max-w-2xl w-full">
        <div class="bg-white rounded-xl shadow-lg overflow-hidden">
          <!-- Header -->
          <div class="bg-gradient-to-r from-primary-600 to-purple-600 px-8 py-6 text-white text-center">
            <h1 class="text-3xl font-bold mb-2">환영합니다! Welcome!</h1>
            <p class="text-primary-100">Let's personalize your Korean learning experience</p>
          </div>

          <!-- Progress Bar -->
          <div class="px-8 py-4 bg-gray-50">
            <div class="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>Step {{ currentStep() }} of {{ totalSteps }}</span>
              <span>{{ Math.round((currentStep() / totalSteps) * 100) }}% Complete</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div 
                class="bg-gradient-to-r from-primary-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                [style.width.%]="(currentStep() / totalSteps) * 100"
              ></div>
            </div>
          </div>

          <!-- Content -->
          <div class="px-8 py-8">
            
            <!-- Step 1: Learning Level -->
            @if (currentStep() === 1) {
              <div class="text-center mb-8">
                <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg class="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
                  </svg>
                </div>
                <h2 class="text-2xl font-bold text-gray-900 mb-2">What's your Korean level?</h2>
                <p class="text-gray-600">This helps us recommend the right content for you.</p>
              </div>

              <div class="space-y-4">
                <label class="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300" 
                       [class.border-primary-500]="learningLevel() === 'beginner'"
                       [class.bg-primary-50]="learningLevel() === 'beginner'">
                  <input 
                    type="radio" 
                    name="learningLevel" 
                    value="beginner"
                    [(ngModel)]="learningLevel"
                    class="text-primary-600 focus:ring-primary-500"
                  />
                  <div class="ml-4">
                    <div class="text-lg font-medium text-gray-900">Beginner (초급)</div>
                    <div class="text-gray-600">I'm just starting to learn Korean</div>
                    <div class="text-sm text-gray-500">Learn basic vocabulary, simple phrases, and Hangul</div>
                  </div>
                </label>

                <label class="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300"
                       [class.border-primary-500]="learningLevel() === 'intermediate'"
                       [class.bg-primary-50]="learningLevel() === 'intermediate'">
                  <input 
                    type="radio" 
                    name="learningLevel" 
                    value="intermediate"
                    [(ngModel)]="learningLevel"
                    class="text-primary-600 focus:ring-primary-500"
                  />
                  <div class="ml-4">
                    <div class="text-lg font-medium text-gray-900">Intermediate (중급)</div>
                    <div class="text-gray-600">I know some Korean basics</div>
                    <div class="text-sm text-gray-500">Practice conversations and complex grammar</div>
                  </div>
                </label>

                <label class="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300"
                       [class.border-primary-500]="learningLevel() === 'advanced'"
                       [class.bg-primary-50]="learningLevel() === 'advanced'">
                  <input 
                    type="radio" 
                    name="learningLevel" 
                    value="advanced"
                    [(ngModel)]="learningLevel"
                    class="text-primary-600 focus:ring-primary-500"
                  />
                  <div class="ml-4">
                    <div class="text-lg font-medium text-gray-900">Advanced (고급)</div>
                    <div class="text-gray-600">I'm comfortable with Korean</div>
                    <div class="text-sm text-gray-500">Refine fluency and learn advanced concepts</div>
                  </div>
                </label>
              </div>
            }

            <!-- Step 2: Daily Study Goal -->
            @if (currentStep() === 2) {
              <div class="text-center mb-8">
                <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg class="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
                <h2 class="text-2xl font-bold text-gray-900 mb-2">How much time can you dedicate?</h2>
                <p class="text-gray-600">Set a realistic daily goal to build a consistent habit.</p>
              </div>

              <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                <label class="flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300"
                       [class.border-primary-500]="dailyGoalMinutes() === 15"
                       [class.bg-primary-50]="dailyGoalMinutes() === 15">
                  <input 
                    type="radio" 
                    name="dailyGoal" 
                    [value]="15"
                    [(ngModel)]="dailyGoalMinutes"
                    class="text-primary-600 focus:ring-primary-500 mb-2"
                  />
                  <div class="text-lg font-bold text-primary-600">15 min</div>
                  <div class="text-sm text-gray-600 text-center">Quick daily dose</div>
                </label>

                <label class="flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300"
                       [class.border-primary-500]="dailyGoalMinutes() === 30"
                       [class.bg-primary-50]="dailyGoalMinutes() === 30">
                  <input 
                    type="radio" 
                    name="dailyGoal" 
                    [value]="30"
                    [(ngModel)]="dailyGoalMinutes"
                    class="text-primary-600 focus:ring-primary-500 mb-2"
                  />
                  <div class="text-lg font-bold text-primary-600">30 min</div>
                  <div class="text-sm text-gray-600 text-center">Recommended</div>
                </label>

                <label class="flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300"
                       [class.border-primary-500]="dailyGoalMinutes() === 45"
                       [class.bg-primary-50]="dailyGoalMinutes() === 45">
                  <input 
                    type="radio" 
                    name="dailyGoal" 
                    [value]="45"
                    [(ngModel)]="dailyGoalMinutes"
                    class="text-primary-600 focus:ring-primary-500 mb-2"
                  />
                  <div class="text-lg font-bold text-primary-600">45 min</div>
                  <div class="text-sm text-gray-600 text-center">Serious learner</div>
                </label>

                <label class="flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300"
                       [class.border-primary-500]="dailyGoalMinutes() === 60"
                       [class.bg-primary-50]="dailyGoalMinutes() === 60">
                  <input 
                    type="radio" 
                    name="dailyGoal" 
                    [value]="60"
                    [(ngModel)]="dailyGoalMinutes"
                    class="text-primary-600 focus:ring-primary-500 mb-2"
                  />
                  <div class="text-lg font-bold text-primary-600">1 hour</div>
                  <div class="text-sm text-gray-600 text-center">Intensive</div>
                </label>

                <label class="flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300"
                       [class.border-primary-500]="dailyGoalMinutes() === 90"
                       [class.bg-primary-50]="dailyGoalMinutes() === 90">
                  <input 
                    type="radio" 
                    name="dailyGoal" 
                    [value]="90"
                    [(ngModel)]="dailyGoalMinutes"
                    class="text-primary-600 focus:ring-primary-500 mb-2"
                  />
                  <div class="text-lg font-bold text-primary-600">1.5 hours</div>
                  <div class="text-sm text-gray-600 text-center">Dedicated</div>
                </label>

                <label class="flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300"
                       [class.border-primary-500]="dailyGoalMinutes() === 120"
                       [class.bg-primary-50]="dailyGoalMinutes() === 120">
                  <input 
                    type="radio" 
                    name="dailyGoal" 
                    [value]="120"
                    [(ngModel)]="dailyGoalMinutes"
                    class="text-primary-600 focus:ring-primary-500 mb-2"
                  />
                  <div class="text-lg font-bold text-primary-600">2 hours</div>
                  <div class="text-sm text-gray-600 text-center">Expert mode</div>
                </label>
              </div>
            }

            <!-- Step 3: Preferred Study Time -->
            @if (currentStep() === 3) {
              <div class="text-center mb-8">
                <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg class="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
                  </svg>
                </div>
                <h2 class="text-2xl font-bold text-gray-900 mb-2">When do you prefer to study?</h2>
                <p class="text-gray-600">We'll send you reminders at the right time for you.</p>
              </div>

              <div class="space-y-4">
                <label class="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300"
                       [class.border-primary-500]="preferredStudyTime() === 'morning'"
                       [class.bg-primary-50]="preferredStudyTime() === 'morning'">
                  <input 
                    type="radio" 
                    name="preferredTime" 
                    value="morning"
                    [(ngModel)]="preferredStudyTime"
                    class="text-primary-600 focus:ring-primary-500"
                  />
                  <div class="ml-4 flex items-center">
                    <div class="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
                      <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
                      </svg>
                    </div>
                    <div>
                      <div class="text-lg font-medium text-gray-900">Morning (6 AM - 12 PM)</div>
                      <div class="text-gray-600">Start your day with Korean</div>
                    </div>
                  </div>
                </label>

                <label class="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300"
                       [class.border-primary-500]="preferredStudyTime() === 'afternoon'"
                       [class.bg-primary-50]="preferredStudyTime() === 'afternoon'">
                  <input 
                    type="radio" 
                    name="preferredTime" 
                    value="afternoon"
                    [(ngModel)]="preferredStudyTime"
                    class="text-primary-600 focus:ring-primary-500"
                  />
                  <div class="ml-4 flex items-center">
                    <div class="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mr-4">
                      <svg class="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
                      </svg>
                    </div>
                    <div>
                      <div class="text-lg font-medium text-gray-900">Afternoon (12 PM - 6 PM)</div>
                      <div class="text-gray-600">Study during your break</div>
                    </div>
                  </div>
                </label>

                <label class="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300"
                       [class.border-primary-500]="preferredStudyTime() === 'evening'"
                       [class.bg-primary-50]="preferredStudyTime() === 'evening'">
                  <input 
                    type="radio" 
                    name="preferredTime" 
                    value="evening"
                    [(ngModel)]="preferredStudyTime"
                    class="text-primary-600 focus:ring-primary-500"
                  />
                  <div class="ml-4 flex items-center">
                    <div class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mr-4">
                      <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
                      </svg>
                    </div>
                    <div>
                      <div class="text-lg font-medium text-gray-900">Evening (6 PM - 12 AM)</div>
                      <div class="text-gray-600">Wind down with Korean</div>
                    </div>
                  </div>
                </label>

                <label class="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300"
                       [class.border-primary-500]="preferredStudyTime() === ''"
                       [class.bg-primary-50]="preferredStudyTime() === ''">
                  <input 
                    type="radio" 
                    name="preferredTime" 
                    value=""
                    [(ngModel)]="preferredStudyTime"
                    class="text-primary-600 focus:ring-primary-500"
                  />
                  <div class="ml-4">
                    <div class="text-lg font-medium text-gray-900">No Preference</div>
                    <div class="text-gray-600">I'll study whenever I can</div>
                  </div>
                </label>
              </div>
            }

            <!-- Step 4: Notifications -->
            @if (currentStep() === 4) {
              <div class="text-center mb-8">
                <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg class="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-5 5v-5zM4 14V4h7l5 5v5H4z"></path>
                  </svg>
                </div>
                <h2 class="text-2xl font-bold text-gray-900 mb-2">Stay motivated with reminders</h2>
                <p class="text-gray-600">Choose how you'd like us to keep you on track.</p>
              </div>

              <div class="space-y-6">
                <div class="bg-primary-50 rounded-lg p-6">
                  <div class="flex items-start">
                    <div class="flex items-center h-5 mt-1">
                      <input 
                        id="push-notifications" 
                        type="checkbox" 
                        [(ngModel)]="notificationEnabled"
                        class="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500"
                      />
                    </div>
                    <div class="ml-3">
                      <label for="push-notifications" class="text-lg font-medium text-gray-900 cursor-pointer">
                        Push Notifications
                      </label>
                      <p class="text-gray-600 mt-1">Get reminders on your device to maintain your study streak</p>
                    </div>
                  </div>
                </div>

                <div class="bg-blue-50 rounded-lg p-6">
                  <div class="flex items-start">
                    <div class="flex items-center h-5 mt-1">
                      <input 
                        id="email-notifications" 
                        type="checkbox" 
                        [(ngModel)]="emailNotifications"
                        class="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500"
                      />
                    </div>
                    <div class="ml-3">
                      <label for="email-notifications" class="text-lg font-medium text-gray-900 cursor-pointer">
                        Email Notifications
                      </label>
                      <p class="text-gray-600 mt-1">Receive weekly progress reports and learning tips</p>
                    </div>
                  </div>
                </div>

                <div class="bg-gray-50 rounded-lg p-4">
                  <p class="text-sm text-gray-600">
                    <svg class="w-4 h-4 text-gray-400 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    You can change these settings anytime in your profile preferences.
                  </p>
                </div>
              </div>
            }

            <!-- Error Message -->
            @if (errorMessage()) {
              <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div class="flex">
                  <div class="flex-shrink-0">
                    <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
                    </svg>
                  </div>
                  <div class="ml-3">
                    <p class="text-sm text-red-800">{{ errorMessage() }}</p>
                  </div>
                </div>
              </div>
            }
          </div>

          <!-- Navigation -->
          <div class="px-8 py-6 bg-gray-50 flex justify-between">
            <button 
              (click)="previousStep()"
              [disabled]="currentStep() === 1"
              class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              Previous
            </button>

            @if (currentStep() < totalSteps) {
              <button 
                (click)="nextStep()"
                [disabled]="!canProceed()"
                class="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200"
              >
                Next
              </button>
            } @else {
              <button 
                (click)="finishOnboarding()"
                [disabled]="isLoading() || !canProceed()"
                class="px-8 py-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg hover:from-primary-700 hover:to-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200"
              >
                @if (isLoading()) {
                  <div class="flex items-center">
                    <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Setting up...
                  </div>
                } @else {
                  Start Learning Korean! 🚀
                }
              </button>
            }
          </div>

          <!-- Skip Option -->
          <div class="px-8 py-4 bg-gray-100 text-center">
            <button 
              (click)="skipOnboarding()"
              class="text-sm text-gray-500 hover:text-gray-700 transition-colors duration-200"
            >
              Skip and go to dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class OnboardingComponent {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private router = inject(Router);

  // Make Math available in template
  Math = Math;

  // Signals
  currentStep = signal(1);
  totalSteps = 4;
  isLoading = signal(false);
  errorMessage = signal('');

  // Form data signals
  learningLevel = signal('beginner');
  dailyGoalMinutes = signal(30);
  preferredStudyTime = signal('');
  notificationEnabled = signal(true);
  emailNotifications = signal(true);

  // Computed
  canProceed = computed(() => {
    switch (this.currentStep()) {
      case 1:
        return this.learningLevel().trim() !== '';
      case 2:
        return this.dailyGoalMinutes() > 0;
      case 3:
        return true; // No preference is valid
      case 4:
        return true; // Any combination of notifications is valid
      default:
        return false;
    }
  });

  nextStep(): void {
    if (this.canProceed() && this.currentStep() < this.totalSteps) {
      this.currentStep.set(this.currentStep() + 1);
    }
  }

  previousStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.set(this.currentStep() - 1);
    }
  }

  finishOnboarding(): void {
    if (!this.canProceed() || this.isLoading()) return;

    this.isLoading.set(true);
    this.errorMessage.set('');

    const preferences: UserPreferencesUpdate = {
      learning_level: this.learningLevel(),
      daily_goal_minutes: this.dailyGoalMinutes(),
      preferred_study_time: this.preferredStudyTime() || undefined,
      notification_enabled: this.notificationEnabled(),
      email_notifications: this.emailNotifications()
    };

    this.apiService.updateUserPreferences(preferences).subscribe({
      next: (updatedUser) => {
        this.authService.updateUserData(updatedUser);
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          error.message || 'Failed to save preferences. Please try again.'
        );
      }
    });
  }

  skipOnboarding(): void {
    this.router.navigate(['/dashboard']);
  }
}