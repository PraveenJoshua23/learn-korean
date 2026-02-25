import { Component, OnInit, OnDestroy, inject, signal, computed, HostListener } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FSRSService } from '../../../services/fsrs.service';
import { 
  StudyCard, 
  Grade, 
  GRADE_BUTTONS, 
  GradeButton,
  VocabularyCard,
  GrammarCard,
  ReviewResult,
  getCardStateLabel,
  formatInterval,
  CardState
} from '../../../models/fsrs.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-study-session',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Progress Bar -->
      <div class="sticky top-0 bg-white shadow-sm z-10">
        <div class="max-w-4xl mx-auto px-4 py-4">
          <div class="flex items-center justify-between mb-2">
            <button
              (click)="exitSession()"
              class="text-gray-600 hover:text-gray-800 flex items-center"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
              </svg>
              Exit Study
            </button>
            
            @if (sessionProgress()) {
              <div class="text-sm text-gray-600">
                {{ sessionProgress()?.completed }} / {{ sessionProgress()?.total }} cards
              </div>
            }
          </div>
          
          @if (sessionProgress()) {
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div 
                class="bg-blue-600 h-2 rounded-full transition-all duration-300"
                [style.width.%]="sessionProgress()?.percentage || 0"
              ></div>
            </div>
          }
        </div>
      </div>

      <div class="max-w-4xl mx-auto px-4 py-8">
        @if (isLoading()) {
          <!-- Loading State -->
          <div class="text-center py-12">
            <svg class="animate-spin h-8 w-8 text-primary-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p class="text-gray-600">Preparing your study session...</p>
          </div>
        } @else if (currentCard()) {
          <!-- Study Card -->
          <div class="bg-white rounded-xl shadow-lg overflow-hidden mb-6">
            <!-- Card Header -->
            <div class="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
              <div class="flex justify-between items-center text-white">
                <div>
                  <p class="text-sm opacity-90">{{ getCardTypeLabel() }}</p>
                  <p class="text-lg font-semibold">{{ getCardStateLabelDisplay() }}</p>
                </div>
                <div class="text-right">
                  <p class="text-sm opacity-90">Next Review</p>
                  <p class="text-lg font-semibold">{{ getNextReviewText() }}</p>
                </div>
              </div>
            </div>

            <!-- Card Content -->
            <div class="p-8">
              @if (isVocabularyCard()) {
                <!-- Vocabulary Card -->
                <div class="text-center mb-8">
                  <h1 class="text-5xl font-bold text-gray-900 mb-4 font-korean">
                    {{ getVocabularyContent()?.korean }}
                  </h1>
                  
                  @if (showAnswer()) {
                    <div class="space-y-4">
                      <p class="text-3xl text-gray-700">{{ getVocabularyContent()?.english }}</p>
                      
                      @if (getVocabularyContent()?.pronunciation) {
                        <p class="text-xl text-gray-600">[{{ getVocabularyContent()?.pronunciation }}]</p>
                      }
                      
                      @if (getVocabularyContent()?.examples && (getVocabularyContent()?.examples?.length || 0) > 0) {
                        <div class="bg-gray-50 rounded-lg p-4 mt-6">
                          <p class="text-sm font-medium text-gray-600 mb-2">Example:</p>
                          <p class="text-gray-800 italic">{{ getVocabularyContent()?.examples?.[0] }}</p>
                        </div>
                      }
                      
                      <!-- Speech Button -->
                      <button
                        (click)="playPronunciation()"
                        class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all duration-200 flex items-center mx-auto"
                      >
                        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M12 6l-3 3H6a1 1 0 00-1 1v4a1 1 0 001 1h3l3 3V6z"/>
                        </svg>
                        🔊 Play Audio
                      </button>
                    </div>
                  } @else {
                    <div class="py-8">
                      <p class="text-gray-600 mb-4">Think of the meaning...</p>
                      <button
                        (click)="revealAnswer()"
                        class="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 text-lg font-medium"
                      >
                        Show Answer
                      </button>
                    </div>
                  }
                </div>
              } @else if (isGrammarCard()) {
                <!-- Grammar Card -->
                <div class="mb-8">
                  <h1 class="text-3xl font-bold text-gray-900 mb-4">
                    {{ getGrammarContent()?.title }}
                  </h1>
                  
                  @if (showAnswer()) {
                    <div class="space-y-6">
                      <div class="prose max-w-none">
                        <p class="text-lg text-gray-700 leading-relaxed">
                          {{ getGrammarContent()?.explanation }}
                        </p>
                      </div>
                      
                      @if (getGrammarContent()?.examples && (getGrammarContent()?.examples?.length || 0) > 0) {
                        <div class="bg-gray-50 rounded-lg p-6">
                          <h3 class="text-lg font-semibold text-gray-900 mb-4">Examples:</h3>
                          <div class="space-y-3">
                            @for (example of getGrammarContent()?.examples; track example) {
                              <p class="text-gray-800 border-l-4 border-blue-500 pl-4">{{ example }}</p>
                            }
                          </div>
                        </div>
                      }
                    </div>
                  } @else {
                    <div class="py-8">
                      <p class="text-gray-600 mb-4">Recall the grammar pattern and its usage...</p>
                      <button
                        (click)="revealAnswer()"
                        class="bg-purple-600 text-white px-8 py-3 rounded-lg hover:bg-purple-700 transition-all duration-200 text-lg font-medium"
                      >
                        Show Explanation
                      </button>
                    </div>
                  }
                </div>
              }

              <!-- Grade Buttons -->
              @if (showAnswer()) {
                <div class="border-t pt-6">
                  <p class="text-center text-gray-600 mb-4">How well did you recall this?</p>
                  <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                    @for (button of gradeButtons; track button.grade) {
                      <button
                        (click)="submitGrade(button.grade)"
                        [disabled]="isSubmittingGrade()"
                        class="p-4 rounded-lg text-white font-medium transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50"
                        [class]="button.color"
                      >
                        <div class="text-center">
                          <div class="text-lg font-bold mb-1">{{ button.label }}</div>
                          <div class="text-xs opacity-90">{{ button.description }}</div>
                          <div class="text-xs opacity-75 mt-1">Press {{ button.shortcut }}</div>
                        </div>
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Session Stats -->
          @if (sessionProgress()) {
            <div class="bg-white rounded-lg shadow p-4">
              <div class="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p class="text-2xl font-bold text-green-600">{{ sessionStats().correct }}</p>
                  <p class="text-sm text-gray-600">Correct</p>
                </div>
                <div>
                  <p class="text-2xl font-bold text-red-600">{{ sessionStats().incorrect }}</p>
                  <p class="text-sm text-gray-600">Incorrect</p>
                </div>
                <div>
                  <p class="text-2xl font-bold text-blue-600">{{ sessionStats().remaining }}</p>
                  <p class="text-sm text-gray-600">Remaining</p>
                </div>
              </div>
            </div>
          }
        } @else {
          <!-- Session Complete -->
          <div class="text-center py-12">
            <div class="text-6xl mb-4">🎉</div>
            <h2 class="text-3xl font-bold text-gray-900 mb-4">Session Complete!</h2>
            <p class="text-gray-600 mb-8">Great job on completing your study session.</p>
            
            @if (finalStats()) {
              <div class="bg-white rounded-lg shadow-md p-6 mb-8 max-w-md mx-auto">
                <h3 class="text-lg font-semibold mb-4">Session Summary</h3>
                <div class="grid grid-cols-2 gap-4">
                  <div class="text-center">
                    <p class="text-2xl font-bold text-blue-600">{{ finalStats()?.cards_reviewed }}</p>
                    <p class="text-sm text-gray-600">Cards Reviewed</p>
                  </div>
                  <div class="text-center">
                    <p class="text-2xl font-bold text-green-600">{{ finalStats()?.cards_learned }}</p>
                    <p class="text-sm text-gray-600">Cards Learned</p>
                  </div>
                </div>
              </div>
            }
            
            <div class="space-x-4">
              <button
                (click)="returnToDashboard()"
                class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200"
              >
                Back to Dashboard
              </button>
              <button
                (click)="startNewSession()"
                class="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-all duration-200"
              >
                Start New Session
              </button>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class StudySessionComponent implements OnInit, OnDestroy {
  private fsrsService = inject(FSRSService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Signals
  isLoading = signal(true);
  showAnswer = signal(false);
  submittingGrade = signal(false);
  reviewStartTime = signal<number>(0);
  
  // FSRS observables converted to signals
  currentCard = signal<StudyCard | null>(null);
  sessionProgress = signal<{completed: number, total: number, percentage: number} | null>(null);
  finalStats = signal<any>(null);

  // Computed values
  gradeButtons = GRADE_BUTTONS;
  
  sessionStats = computed(() => {
    const progress = this.sessionProgress();
    if (!progress) return { correct: 0, incorrect: 0, remaining: 0 };
    
    return {
      correct: 0, // TODO: Track from review history
      incorrect: 0, // TODO: Track from review history  
      remaining: progress.total - progress.completed
    };
  });

  // Subscriptions
  private subscriptions: Subscription[] = [];

  ngOnInit(): void {
    // Subscribe to FSRS service observables
    this.subscriptions.push(
      this.fsrsService.currentCard$.subscribe(card => {
        this.currentCard.set(card);
        this.showAnswer.set(false);
        this.reviewStartTime.set(Date.now());
      }),

      this.fsrsService.sessionProgress$.subscribe(progress => {
        this.sessionProgress.set(progress);
      }),

      this.fsrsService.currentSession$.subscribe(session => {
        if (!session) {
          this.finalStats.set({ cards_reviewed: 0, cards_learned: 0 }); // TODO: Get actual stats
        }
        this.isLoading.set(false);
      })
    );

    // Check if there's an active session, if not redirect to dashboard
    if (!this.fsrsService.hasActiveSession()) {
      this.router.navigate(['/study']);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  // Keyboard shortcuts
  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent): void {
    if (!this.showAnswer()) {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        this.revealAnswer();
      }
      return;
    }

    // Grade shortcuts
    const gradeKey = parseInt(event.key);
    if (gradeKey >= 1 && gradeKey <= 4) {
      event.preventDefault();
      this.submitGrade(gradeKey as Grade);
    }
  }

  revealAnswer(): void {
    this.showAnswer.set(true);
  }

  submitGrade(grade: Grade): void {
    if (this.submittingGrade() || !this.currentCard()) return;

    this.submittingGrade.set(true);
    
    const responseTime = Date.now() - this.reviewStartTime();
    const review: ReviewResult = {
      grade,
      response_time_ms: responseTime
    };

    this.fsrsService.submitReview(review).subscribe({
      next: (response) => {
        this.submittingGrade.set(false);
        // Card will automatically advance via service observable
      },
      error: (error) => {
        console.error('Error submitting review:', error);
        this.submittingGrade.set(false);
        alert('Failed to submit review. Please try again.');
      }
    });
  }

  playPronunciation(): void {
    const vocab = this.getVocabularyContent();
    if (!vocab?.korean) return;

    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(vocab.korean);
      utterance.lang = 'ko-KR';
      utterance.rate = 0.8;
      
      const voices = speechSynthesis.getVoices();
      const koreanVoice = voices.find(voice => 
        voice.lang.startsWith('ko') || voice.lang.includes('KR')
      );
      
      if (koreanVoice) {
        utterance.voice = koreanVoice;
      }
      
      speechSynthesis.speak(utterance);
    }
  }

  exitSession(): void {
    if (confirm('Are you sure you want to exit this study session? Your progress will be saved.')) {
      this.fsrsService.endCurrentSession().subscribe({
        next: () => {
          this.router.navigate(['/study']);
        },
        error: (error) => {
          console.error('Error ending session:', error);
          this.router.navigate(['/study']);
        }
      });
    }
  }

  returnToDashboard(): void {
    this.router.navigate(['/study']);
  }

  startNewSession(): void {
    // TODO: Implement quick restart with same parameters
    this.router.navigate(['/study']);
  }

  // Helper methods
  isVocabularyCard(): boolean {
    return this.currentCard()?.fsrs_card.content_type === 'vocabulary';
  }

  isGrammarCard(): boolean {
    return this.currentCard()?.fsrs_card.content_type === 'grammar';
  }

  getVocabularyContent(): VocabularyCard | null {
    const card = this.currentCard();
    return this.isVocabularyCard() ? card?.content as VocabularyCard : null;
  }

  getGrammarContent(): GrammarCard | null {
    const card = this.currentCard();
    return this.isGrammarCard() ? card?.content as GrammarCard : null;
  }

  getCardTypeLabel(): string {
    return this.isVocabularyCard() ? 'Vocabulary' : 'Grammar';
  }

  getCardStateLabelDisplay(): string {
    const card = this.currentCard()?.fsrs_card;
    if (!card?.state) return '';
    return getCardStateLabel(card.state as CardState);
  }

  getNextReviewText(): string {
    const card = this.currentCard()?.fsrs_card;
    if (!card) return '';
    
    return formatInterval(card.interval_days);
  }

  isSubmittingGrade(): boolean {
    return this.submittingGrade();
  }
}