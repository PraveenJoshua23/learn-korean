import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { Vocabulary } from '../../../models/vocabulary.model';
import { Progress } from '../../../models/progress.model';

@Component({
  selector: 'app-vocabulary-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Back Button -->
        <div class="mb-6">
          <button
            (click)="goBack()"
            class="inline-flex items-center text-primary-600 hover:text-primary-700 transition-colors duration-200"
          >
            <svg
              class="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            {{ getBackButtonText() }}
          </button>
        </div>

        @if (isLoading()) {
          <!-- Loading State -->
          <div class="text-center py-12">
            <svg
              class="animate-spin h-8 w-8 text-primary-600 mx-auto mb-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <p class="text-gray-600">Loading vocabulary details...</p>
          </div>
        } @else if (vocabulary()) {
          <!-- Vocabulary Detail -->
          <div class="bg-white rounded-xl shadow-lg overflow-hidden">
            <!-- Header Section -->
            <div
              class="bg-gradient-to-r from-primary-600 to-primary-700 text-white p-8"
            >
              <div class="flex justify-between items-start">
                <div class="flex-1">
                  <h1 class="text-4xl font-bold mb-2 font-korean">
                    {{ vocabulary()!.korean }}
                  </h1>
                  <p class="text-2xl text-primary-100 mb-2">
                    {{ vocabulary()!.english }}
                  </p>
                  @if (vocabulary()!.pronunciation) {
                    <p class="text-lg text-primary-200">
                      [{{ vocabulary()!.pronunciation }}]
                    </p>
                  }
                </div>

                <!-- Progress Circle -->
                <div class="flex flex-col items-center">
                  <div class="relative w-24 h-24">
                    <svg
                      class="w-24 h-24 transform -rotate-90"
                      viewBox="0 0 36 36"
                    >
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="rgba(255,255,255,0.2)"
                        stroke-width="2"
                      />
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="white"
                        stroke-width="2"
                        [style.stroke-dasharray]="progressCircumference"
                        [style.stroke-dashoffset]="progressOffset()"
                        stroke-linecap="round"
                      />
                    </svg>
                    <div
                      class="absolute inset-0 flex items-center justify-center"
                    >
                      <span class="text-xl font-bold text-white"
                        >{{ userProgress() }}%</span
                      >
                    </div>
                  </div>
                  <p class="text-primary-200 text-sm mt-2">
                    {{ getProgressLabel() }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Image Section -->
            @if (vocabulary()!.image_url) {
              <div class="relative bg-gray-100">
                <div class="flex items-center justify-center p-6">
                  <img
                    [src]="vocabulary()!.image_url"
                    [alt]="vocabulary()!.korean + ' - ' + vocabulary()!.english"
                    class="max-h-72 w-auto rounded-xl shadow-md object-contain"
                    (error)="onImageError($event)"
                  />
                </div>
              </div>
            }

            <div class="p-8">
              <!-- Meta Information -->
              <div class="flex flex-wrap gap-4 mb-8">
                <span
                  class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium {{
                    getDifficultyColor()
                  }}"
                >
                  {{ getDifficultyLabel(vocabulary()!.difficulty_level) }}
                </span>
                <span
                  class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800"
                >
                  {{ vocabulary()!.category }}
                </span>
              </div>

              <!-- Examples Section -->
              @if (
                vocabulary()!.examples && vocabulary()!.examples.length > 0
              ) {
                <div class="mb-8">
                  <h2 class="text-xl font-semibold text-gray-900 mb-4">
                    Examples
                  </h2>
                  <div class="space-y-4">
                    @for (example of vocabulary()!.examples; track example) {
                      <div
                        class="bg-gray-50 rounded-lg p-4 border-l-4 border-primary-500"
                      >
                        <p class="text-gray-800 font-korean">{{ example }}</p>
                      </div>
                    }
                  </div>
                </div>
              }

              <!-- Progress Section -->
              <div class="mb-8">
                <h2 class="text-xl font-semibold text-gray-900 mb-4">
                  Your Progress
                </h2>
                <div class="bg-gray-50 rounded-lg p-6">
                  <div class="flex justify-between items-center mb-4">
                    <span class="text-sm font-medium text-gray-700"
                      >Mastery Level</span
                    >
                    <span class="text-sm text-gray-600"
                      >{{ userProgress() }}%</span
                    >
                  </div>

                  <!-- Progress Slider -->
                  <div class="mb-4">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="10"
                      [(ngModel)]="localProgress"
                      (ngModelChange)="onProgressChange()"
                      class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer progress-slider"
                      [disabled]="isUpdatingProgress()"
                    />
                    <div
                      class="flex justify-between text-xs text-gray-500 mt-1"
                    >
                      <span>New</span>
                      <span>Learning</span>
                      <span>Mastered</span>
                    </div>
                  </div>

                  <!-- Progress Status -->
                  <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-2">
                      <div
                        class="w-3 h-3 rounded-full {{ getStatusColor() }}"
                      ></div>
                      <span class="text-sm text-gray-700">{{
                        getProgressLabel()
                      }}</span>
                    </div>

                    @if (hasProgressChanged()) {
                      <button
                        (click)="saveProgress()"
                        [disabled]="isUpdatingProgress()"
                        class="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        @if (isUpdatingProgress()) {
                          <svg
                            class="animate-spin h-4 w-4"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              class="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              stroke-width="4"
                            ></circle>
                            <path
                              class="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                        } @else {
                          Save Progress
                        }
                      </button>
                    }
                  </div>
                </div>
              </div>

              <!-- Quick Actions -->
              <div class="flex flex-wrap gap-4">
                <button
                  (click)="markAsLearned()"
                  [disabled]="userProgress() >= 100 || isUpdatingProgress()"
                  class="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-all duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed active:scale-95"
                >
                  @if (userProgress() >= 100) {
                    ✓ Already Mastered
                  } @else {
                    Mark as Mastered
                  }
                </button>

                <button
                  (click)="markAsReviewing()"
                  [disabled]="isUpdatingProgress()"
                  class="bg-yellow-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-yellow-700 transition-all duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed active:scale-95"
                >
                  Mark for Review
                </button>

                <button
                  (click)="playPronunciation()"
                  class="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-all duration-200 active:scale-95"
                >
                  🔊 Play Audio
                </button>
              </div>
            </div>
          </div>

          <!-- Navigation -->
          <div class="flex justify-between items-center mt-8">
            <button
              (click)="goToPrevious()"
              class="flex items-center px-6 py-3 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200"
            >
              <svg
                class="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Previous
            </button>

            <button
              (click)="goToNext()"
              class="flex items-center px-6 py-3 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200"
            >
              Next
              <svg
                class="w-5 h-5 ml-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        } @else {
          <!-- Error State -->
          <div class="text-center py-12">
            <div class="text-6xl mb-4">😕</div>
            <h3 class="text-lg font-medium text-gray-900 mb-2">
              Vocabulary not found
            </h3>
            <p class="text-gray-600 mb-4">
              The vocabulary item you're looking for doesn't exist.
            </p>
            <a
              routerLink="/vocabulary"
              class="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-all duration-200"
            >
              Back to Vocabulary List
            </a>
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .progress-slider::-webkit-slider-thumb {
        appearance: none;
        height: 20px;
        width: 20px;
        border-radius: 50%;
        background: #3b82f6;
        cursor: pointer;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
      }

      .progress-slider::-moz-range-thumb {
        height: 20px;
        width: 20px;
        border-radius: 50%;
        background: #3b82f6;
        cursor: pointer;
        border: none;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
      }
    `,
  ],
})
export class VocabularyDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private apiService = inject(ApiService);
  private router = inject(Router);

  // Signals
  vocabulary = signal<Vocabulary | null>(null);
  userProgress = signal(0);
  localProgress = signal(0);
  isLoading = signal(true);
  isUpdatingProgress = signal(false);
  sourceCategory = signal<string | null>(null);

  // Computed
  progressCircumference = 100;
  progressOffset = computed(() => {
    const progress = this.userProgress();
    return (
      this.progressCircumference - (progress / 100) * this.progressCircumference
    );
  });

  hasProgressChanged = computed(
    () => this.localProgress() !== this.userProgress(),
  );

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const id = parseInt(params['id']);
      if (id) {
        this.loadVocabulary(id);
        this.loadProgress(id);
      }
    });

    // Check for source category in query parameters
    this.route.queryParams.subscribe((queryParams) => {
      if (queryParams['category']) {
        this.sourceCategory.set(queryParams['category']);
      }
    });
  }

  private loadVocabulary(id: number): void {
    this.isLoading.set(true);

    this.apiService.getVocabularyItem(id).subscribe({
      next: (vocab) => {
        this.vocabulary.set(vocab);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading vocabulary:', error);
        this.isLoading.set(false);
      },
    });
  }

  private loadProgress(vocabularyId: number): void {
    this.apiService.getProgress().subscribe({
      next: (progress) => {
        const userProgress = progress.find(
          (p) =>
            p.content_type === 'vocabulary' && p.content_id === vocabularyId,
        );
        const progressValue = userProgress ? userProgress.mastery_level : 0;
        this.userProgress.set(progressValue);
        this.localProgress.set(progressValue);
      },
      error: (error) => {
        console.error('Error loading progress:', error);
      },
    });
  }

  onProgressChange(): void {
    // Progress updates are handled by the save button
  }

  saveProgress(): void {
    const vocab = this.vocabulary();
    if (!vocab) return;

    this.isUpdatingProgress.set(true);

    this.apiService
      .updateProgress({
        content_type: 'vocabulary',
        content_id: vocab.id,
        mastery_level: this.localProgress(),
      })
      .subscribe({
        next: () => {
          this.userProgress.set(this.localProgress());
          this.isUpdatingProgress.set(false);
        },
        error: (error) => {
          console.error('Error updating progress:', error);
          this.isUpdatingProgress.set(false);
          // Reset local progress on error
          this.localProgress.set(this.userProgress());
        },
      });
  }

  markAsLearned(): void {
    const vocab = this.vocabulary();
    if (!vocab) return;

    this.isUpdatingProgress.set(true);

    this.apiService.markAsLearned('vocabulary', vocab.id).subscribe({
      next: () => {
        this.userProgress.set(100);
        this.localProgress.set(100);
        this.isUpdatingProgress.set(false);
      },
      error: (error) => {
        console.error('Error marking as learned:', error);
        this.isUpdatingProgress.set(false);
      },
    });
  }

  markAsReviewing(): void {
    const vocab = this.vocabulary();
    if (!vocab) return;

    this.isUpdatingProgress.set(true);

    this.apiService.markAsReviewing('vocabulary', vocab.id).subscribe({
      next: () => {
        this.userProgress.set(50);
        this.localProgress.set(50);
        this.isUpdatingProgress.set(false);
      },
      error: (error) => {
        console.error('Error marking as reviewing:', error);
        this.isUpdatingProgress.set(false);
      },
    });
  }

  playPronunciation(): void {
    const vocab = this.vocabulary();
    if (!vocab) return;

    if ('speechSynthesis' in window) {
      this.speakKoreanText(vocab.korean);
    } else {
      // Fallback for browsers without speech synthesis
      alert(
        `Pronunciation: ${vocab.korean}\nNote: Speech synthesis is not supported in your browser.`,
      );
    }
  }

  private speakKoreanText(text: string): void {
    // Cancel any ongoing speech
    speechSynthesis.cancel();

    const speak = () => {
      const utterance = new SpeechSynthesisUtterance(text);

      // Set Korean language
      utterance.lang = 'ko-KR';

      // Configure speech parameters for better Korean pronunciation
      utterance.rate = 0.8; // Slower rate for clearer pronunciation
      utterance.pitch = 1.0; // Normal pitch
      utterance.volume = 1.0; // Full volume

      // Try to use a Korean voice if available
      const voices = speechSynthesis.getVoices();
      const koreanVoice = voices.find(
        (voice) =>
          voice.lang.startsWith('ko') ||
          voice.lang.includes('KR') ||
          voice.name.toLowerCase().includes('korean'),
      );

      if (koreanVoice) {
        utterance.voice = koreanVoice;
        console.log('Using Korean voice:', koreanVoice.name);
      } else {
        console.log('No Korean voice found, using default voice');
      }

      // Add event listeners for better user feedback
      utterance.onstart = () => {
        console.log('Speech started for:', text);
      };

      utterance.onend = () => {
        console.log('Speech ended');
      };

      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event.error);
        alert('Unable to pronounce the word. Please try again.');
      };

      // Speak the Korean word
      speechSynthesis.speak(utterance);
    };

    // Ensure voices are loaded before speaking
    const voices = speechSynthesis.getVoices();
    if (voices.length === 0) {
      // Wait for voices to load
      speechSynthesis.onvoiceschanged = () => {
        speak();
        speechSynthesis.onvoiceschanged = null; // Clean up event listener
      };
    } else {
      speak();
    }
  }

  getProgressLabel(): string {
    const progress = this.userProgress();
    if (progress >= 100) return 'Mastered';
    if (progress >= 50) return 'Learning';
    return 'New';
  }

  getStatusColor(): string {
    const progress = this.userProgress();
    if (progress >= 100) return 'bg-green-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-gray-400';
  }

  getDifficultyLabel(difficulty: string | number): string {
    const labels: { [key: string]: string } = {
      '1': 'beginner',
      '2': 'intermediate',
      '3': 'advanced',
      beginner: 'beginner',
      intermediate: 'intermediate',
      advanced: 'advanced',
    };
    return labels[difficulty.toString()] || difficulty.toString();
  }

  getDifficultyColor(): string {
    const vocab = this.vocabulary();
    if (!vocab) return 'bg-gray-100 text-gray-800';

    const mappedDifficulty = this.getDifficultyLabel(vocab.difficulty_level);
    switch (mappedDifficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  goBack(): void {
    const category = this.sourceCategory();
    if (category) {
      // Navigate back to the specific category page
      this.router.navigate(['/vocabulary/category', category]);
    } else {
      // Fallback to general vocabulary page
      this.router.navigate(['/vocabulary']);
    }
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  getBackButtonText(): string {
    const category = this.sourceCategory();
    if (category) {
      // Capitalize first letter of category name
      const categoryName = category.charAt(0).toUpperCase() + category.slice(1);
      return `Back to ${categoryName}`;
    }
    return 'Back to Vocabulary';
  }

  goToPrevious(): void {
    const vocab = this.vocabulary();
    if (!vocab) return;

    const previousId = vocab.id - 1;
    if (previousId > 0) {
      // Preserve source category in navigation
      const category = this.sourceCategory();
      const queryParams = category ? { category } : {};
      this.router.navigate(['/vocabulary', previousId], { queryParams });
    }
  }

  goToNext(): void {
    const vocab = this.vocabulary();
    if (!vocab) return;

    const nextId = vocab.id + 1;
    // Preserve source category in navigation
    const category = this.sourceCategory();
    const queryParams = category ? { category } : {};
    this.router.navigate(['/vocabulary', nextId], { queryParams });
  }
}
