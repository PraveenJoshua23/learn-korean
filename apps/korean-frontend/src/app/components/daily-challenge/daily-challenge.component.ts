import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DailyChallengeService } from '../../services/daily-challenge.service';
import { DailyChallenge, DailyChallengeProgressUpdate } from '../../models/daily-challenge.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-daily-challenge',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="p-6 h-full">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-xl font-bold text-gray-900 flex items-center">
          <span class="text-2xl mr-2">🎯</span>
          Today's Challenge
        </h3>
        <div class="text-xs text-gray-600">
          {{ getCurrentDate() }}
        </div>
      </div>

      @if (isLoading()) {
        <div class="flex items-center justify-center h-32">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-600"></div>
        </div>
      } @else if (challenge()) {
        <div class="space-y-4">
          <!-- Progress Overview -->
          <div class="bg-white rounded-lg p-3 border border-yellow-200">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm font-medium text-gray-700">Overall Progress</span>
              @if (isCompleted()) {
                <span class="text-green-600 text-xs font-medium flex items-center">
                  <span class="mr-1">✅</span>
                  Completed!
                </span>
              } @else {
                <span class="text-gray-500 text-xs">{{ completedTasks() }}/3 tasks</span>
              }
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div 
                class="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all duration-300"
                [style.width.%]="progressPercentage()"
              ></div>
            </div>
          </div>

          <!-- Vocabulary Section -->
          <div class="bg-white rounded-lg p-4 border border-yellow-200">
            <div class="flex items-center justify-between mb-3">
              <h4 class="font-semibold text-gray-900 flex items-center">
                <span class="mr-2">📖</span>
                Vocabulary ({{ completedVocab() }}/{{ totalVocab() }})
              </h4>
              @if (isVocabCompleted()) {
                <span class="text-green-600 text-sm">✅</span>
              }
            </div>
            <div class="space-y-2 max-h-32 overflow-y-auto">
              @for (vocab of challenge()!.vocabulary_words; track vocab.id) {
                <div 
                  class="flex items-center justify-between p-2 rounded border cursor-pointer transition-colors"
                  [class.bg-green-50]="isVocabItemCompleted(vocab.id)"
                  [class.border-green-200]="isVocabItemCompleted(vocab.id)"
                  [class.bg-gray-50]="!isVocabItemCompleted(vocab.id)"
                  [class.border-gray-200]="!isVocabItemCompleted(vocab.id)"
                  (click)="toggleVocab(vocab.id)"
                >
                  <div>
                    <span class="font-medium text-gray-900">{{ vocab.korean }}</span>
                    <span class="text-sm text-gray-600 ml-2">{{ vocab.english }}</span>
                  </div>
                  <button 
                    class="text-sm px-2 py-1 rounded"
                    [class.bg-green-500]="isVocabItemCompleted(vocab.id)"
                    [class.text-white]="isVocabItemCompleted(vocab.id)"
                    [class.bg-gray-200]="!isVocabItemCompleted(vocab.id)"
                    [class.text-gray-700]="!isVocabItemCompleted(vocab.id)"
                  >
                    {{ isVocabItemCompleted(vocab.id) ? 'Learned' : 'Learn' }}
                  </button>
                </div>
              }
            </div>
          </div>

          <!-- Grammar Section -->
          <div class="bg-white rounded-lg p-4 border border-yellow-200">
            <div class="flex items-center justify-between mb-3">
              <h4 class="font-semibold text-gray-900 flex items-center">
                <span class="mr-2">📝</span>
                Grammar
              </h4>
              @if (isGrammarCompleted()) {
                <span class="text-green-600 text-sm">✅</span>
              }
            </div>
            <div class="space-y-2">
              <h5 class="font-medium text-gray-800">{{ challenge()!.grammar_question.title }}</h5>
              <p class="text-sm text-gray-600">{{ challenge()!.grammar_question.explanation }}</p>
              @if (challenge()!.grammar_question.examples.length > 0) {
                <div class="text-xs text-gray-500">
                  Example: {{ challenge()!.grammar_question.examples[0] }}
                </div>
              }
              <button 
                (click)="toggleGrammar()"
                class="w-full mt-2 px-3 py-2 rounded text-sm font-medium transition-colors"
                [class.bg-green-500]="isGrammarCompleted()"
                [class.text-white]="isGrammarCompleted()"
                [class.bg-yellow-500]="!isGrammarCompleted()"
                [class.text-white]="!isGrammarCompleted()"
              >
                {{ isGrammarCompleted() ? 'Completed' : 'Mark as Studied' }}
              </button>
            </div>
          </div>

          <!-- Chat Section -->
          <div class="bg-white rounded-lg p-4 border border-yellow-200">
            <div class="flex items-center justify-between mb-3">
              <h4 class="font-semibold text-gray-900 flex items-center">
                <span class="mr-2">💬</span>
                AI Chat
              </h4>
              @if (isChatCompleted()) {
                <span class="text-green-600 text-sm">✅</span>
              }
            </div>
            <div class="space-y-2">
              <p class="text-sm text-gray-700">{{ challenge()!.ai_chat_prompt }}</p>
              <div class="flex gap-2">
                <a 
                  routerLink="/chat"
                  class="flex-1 bg-purple-500 text-white px-3 py-2 rounded text-sm font-medium text-center hover:bg-purple-600 transition-colors"
                >
                  Start Chat
                </a>
                @if (!isChatCompleted()) {
                  <button 
                    (click)="toggleChat()"
                    class="bg-yellow-500 text-white px-3 py-2 rounded text-sm font-medium hover:bg-yellow-600 transition-colors"
                  >
                    Mark Done
                  </button>
                }
              </div>
            </div>
          </div>

          <!-- Completion Celebration -->
          @if (isCompleted()) {
            <div class="bg-gradient-to-r from-green-400 to-blue-500 text-white rounded-lg p-4 text-center">
              <div class="text-2xl mb-2">🎉</div>
              <div class="font-bold">Challenge Completed!</div>
              <div class="text-sm opacity-90">Great job! Come back tomorrow for your next challenge.</div>
            </div>
          }
        </div>
      } @else {
        <div class="text-center text-gray-500 py-8">
          <div class="text-4xl mb-2">😔</div>
          <p>No challenge available today</p>
          <p class="text-sm">Please try again later</p>
        </div>
      }
    </div>
  `
})
export class DailyChallengeComponent implements OnInit {
  private dailyChallengeService = inject(DailyChallengeService);
  private authService = inject(AuthService);

  // Signals
  challenge = signal<DailyChallenge | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);

  // Computed
  isCompleted = computed(() => {
    const progress = this.challenge()?.progress;
    return progress?.is_completed ?? false;
  });

  completedTasks = computed(() => {
    const progress = this.challenge()?.progress;
    if (!progress) return 0;
    
    let count = 0;
    if (progress.completed_vocabulary.length === this.challenge()?.vocabulary_words.length) count++;
    if (progress.completed_grammar) count++;
    if (progress.completed_chat) count++;
    return count;
  });

  progressPercentage = computed(() => {
    return (this.completedTasks() / 3) * 100;
  });

  completedVocab = computed(() => {
    return this.challenge()?.progress?.completed_vocabulary.length ?? 0;
  });

  totalVocab = computed(() => {
    return this.challenge()?.vocabulary_words.length ?? 0;
  });

  isVocabCompleted = computed(() => {
    return this.completedVocab() === this.totalVocab() && this.totalVocab() > 0;
  });

  isGrammarCompleted = computed(() => {
    return this.challenge()?.progress?.completed_grammar ?? false;
  });

  isChatCompleted = computed(() => {
    return this.challenge()?.progress?.completed_chat ?? false;
  });

  ngOnInit(): void {
    this.loadDailyChallenge();
  }

  loadDailyChallenge(): void {
    this.isLoading.set(true);
    this.dailyChallengeService.getDailyChallenge().subscribe({
      next: (challenge) => {
        this.challenge.set(challenge);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to load daily challenge:', error);
        this.error.set('Failed to load challenge');
        this.isLoading.set(false);
      }
    });
  }

  isVocabItemCompleted(vocabId: number): boolean {
    const progress = this.challenge()?.progress;
    return progress?.completed_vocabulary.includes(vocabId) ?? false;
  }

  toggleVocab(vocabId: number): void {
    if (this.isVocabItemCompleted(vocabId)) return;

    const update: DailyChallengeProgressUpdate = {
      vocabulary_id: vocabId
    };

    this.updateProgress(update);
  }

  toggleGrammar(): void {
    if (this.isGrammarCompleted()) return;

    const update: DailyChallengeProgressUpdate = {
      grammar_completed: true
    };

    this.updateProgress(update);
  }

  toggleChat(): void {
    if (this.isChatCompleted()) return;

    const update: DailyChallengeProgressUpdate = {
      chat_completed: true
    };

    this.updateProgress(update);
  }

  private updateProgress(update: DailyChallengeProgressUpdate): void {
    this.dailyChallengeService.updateProgress(update).subscribe({
      next: () => {
        // Reload the challenge to get updated progress
        this.loadDailyChallenge();
      },
      error: (error) => {
        console.error('Failed to update progress:', error);
      }
    });
  }

  getCurrentDate(): string {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  }
}