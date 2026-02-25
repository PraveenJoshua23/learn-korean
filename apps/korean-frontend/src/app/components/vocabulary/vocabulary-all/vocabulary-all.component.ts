import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import {
  Vocabulary,
  VocabularySearchParams,
} from '../../../models/vocabulary.model';
import { Progress } from '../../../models/progress.model';

@Component({
  selector: 'app-vocabulary-all',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Header with breadcrumb -->
        <div class="mb-8">
          <nav class="flex mb-4" aria-label="Breadcrumb">
            <ol class="flex items-center space-x-4">
              <li>
                <button
                  (click)="navigateToCategories()"
                  class="text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fill-rule="evenodd"
                      d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                      clip-rule="evenodd"
                    ></path>
                  </svg>
                </button>
              </li>
              <li>
                <button
                  (click)="navigateToCategories()"
                  class="text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Categories
                </button>
              </li>
              <li class="flex items-center">
                <svg
                  class="flex-shrink-0 h-5 w-5 text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fill-rule="evenodd"
                    d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                    clip-rule="evenodd"
                  ></path>
                </svg>
                <span class="ml-4 text-gray-700 font-medium"
                  >All Vocabulary</span
                >
              </li>
            </ol>
          </nav>

          <h1 class="text-3xl font-bold text-gray-900 mb-2">All Vocabulary</h1>
          <p class="text-gray-600">
            Browse and search through all Korean vocabulary words
          </p>
        </div>

        <!-- Search and Filters -->
        <div class="bg-white rounded-xl shadow-md p-6 mb-8">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <!-- Search Input -->
            <div>
              <label
                for="search"
                class="block text-sm font-medium text-gray-700 mb-2"
                >Search</label
              >
              <input
                id="search"
                type="text"
                [(ngModel)]="searchTerm"
                (ngModelChange)="onSearchChange()"
                placeholder="Search vocabulary..."
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <!-- Category Filter -->
            <div>
              <label
                for="category"
                class="block text-sm font-medium text-gray-700 mb-2"
                >Category</label
              >
              <select
                id="category"
                [(ngModel)]="selectedCategory"
                (ngModelChange)="onFilterChange()"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">All Categories</option>
                <option value="basic">Basic</option>
                <option value="food">Food</option>
                <option value="family">Family</option>
                <option value="colors">Colors</option>
                <option value="numbers">Numbers</option>
                <option value="time">Time</option>
                <option value="travel">Travel</option>
              </select>
            </div>

            <!-- Difficulty Filter -->
            <div>
              <label
                for="difficulty"
                class="block text-sm font-medium text-gray-700 mb-2"
                >Difficulty</label
              >
              <select
                id="difficulty"
                [(ngModel)]="selectedDifficulty"
                (ngModelChange)="onFilterChange()"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">All Levels</option>
                @for (level of availableDifficultyLevels(); track level) {
                  <option [value]="level">
                    {{ level.charAt(0).toUpperCase() + level.slice(1) }}
                  </option>
                }
              </select>
            </div>
          </div>
        </div>

        <!-- Loading State -->
        @if (isLoading()) {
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
            <p class="text-gray-600">Loading vocabulary...</p>
          </div>
        }

        <!-- Vocabulary Grid -->
        @if (!isLoading() && vocabularyList().length > 0) {
          <div
            class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"
          >
            @for (vocab of vocabularyList(); track vocab.id) {
              <div
                class="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden group"
              >
                <!-- Image Thumbnail -->
                @if (vocab.image_url) {
                  <div class="w-full h-40 bg-gray-100 overflow-hidden">
                    <img
                      [src]="vocab.image_url"
                      [alt]="vocab.korean"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      (error)="$any($event.target).style.display = 'none'"
                    />
                  </div>
                }
                <div class="p-6">
                  <!-- Header -->
                  <div class="flex justify-between items-start mb-4">
                    <div class="flex-1">
                      <h3
                        class="text-xl font-bold text-gray-900 mb-1 font-korean"
                      >
                        {{ vocab.korean }}
                      </h3>
                      <p class="text-gray-600 text-lg">{{ vocab.english }}</p>
                      @if (vocab.pronunciation) {
                        <p class="text-sm text-gray-500 mt-1">
                          [{{ vocab.pronunciation }}]
                        </p>
                      }
                    </div>

                    <!-- Progress Indicator -->
                    <div class="flex flex-col items-end">
                      <div
                        class="w-12 h-12 rounded-full border-4 flex items-center justify-center {{
                          getProgressColor(getUserProgress(vocab.id))
                        }}"
                      >
                        <span class="text-xs font-bold"
                          >{{ getUserProgress(vocab.id) }}%</span
                        >
                      </div>
                      <span class="text-xs text-gray-500 mt-1">{{
                        getProgressLabel(getUserProgress(vocab.id))
                      }}</span>
                    </div>
                  </div>

                  <!-- Difficulty Badge -->
                  <div class="flex justify-between items-center mb-4">
                    <span
                      class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium {{
                        getDifficultyColor(vocab.difficulty_level)
                      }}"
                    >
                      {{ getDifficultyLabel(vocab.difficulty_level) }}
                    </span>
                    <span
                      class="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded"
                      >{{ vocab.category }}</span
                    >
                  </div>

                  <!-- Example -->
                  @if (vocab.examples && vocab.examples.length > 0) {
                    <div class="bg-gray-50 rounded-lg p-3 mb-4">
                      <p class="text-sm text-gray-600 italic">
                        {{ vocab.examples[0] }}
                      </p>
                    </div>
                  }

                  <!-- Actions -->
                  <div class="flex space-x-2">
                    <button
                      (click)="viewDetail(vocab.id)"
                      class="flex-1 bg-primary-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-primary-700 transition-all duration-200 active:scale-95"
                    >
                      View Details
                    </button>
                    <button
                      (click)="markAsLearned(vocab.id)"
                      [disabled]="
                        getUserProgress(vocab.id) >= 100 || isUpdatingProgress()
                      "
                      class="bg-green-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-green-700 transition-all duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed active:scale-95"
                    >
                      @if (getUserProgress(vocab.id) >= 100) {
                        ✓ Learned
                      } @else {
                        Mark Learned
                      }
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>

          <!-- Pagination -->
          @if (totalItems() > itemsPerPage) {
            <div class="flex justify-center items-center space-x-4">
              <button
                (click)="goToPage(currentPage() - 1)"
                [disabled]="currentPage() <= 1"
                class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <div class="flex space-x-1">
                @for (page of getPageNumbers(); track page) {
                  <button
                    (click)="goToPage(page)"
                    [class]="
                      page === currentPage()
                        ? 'bg-primary-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    "
                    class="px-3 py-2 text-sm font-medium border border-gray-300 rounded-lg transition-colors duration-200"
                  >
                    {{ page }}
                  </button>
                }
              </div>

              <button
                (click)="goToPage(currentPage() + 1)"
                [disabled]="currentPage() >= totalPages()"
                class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          }
        }

        <!-- Empty State -->
        @if (!isLoading() && vocabularyList().length === 0) {
          <div class="text-center py-12">
            <div class="text-6xl mb-4">📚</div>
            <h3 class="text-lg font-medium text-gray-900 mb-2">
              No vocabulary found
            </h3>
            <p class="text-gray-600 mb-4">
              Try adjusting your search or filter criteria.
            </p>
            <button
              (click)="clearFilters()"
              class="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-all duration-200"
            >
              Clear Filters
            </button>
          </div>
        }
      </div>
    </div>
  `,
})
export class VocabularyAllComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private router = inject(Router);

  // Signals
  vocabularyList = signal<Vocabulary[]>([]);
  progress = signal<Progress[]>([]);
  totalItems = signal(0);
  currentPage = signal(1);
  itemsPerPage = 12;
  isLoading = signal(true);
  isUpdatingProgress = signal(false);

  // Filter signals
  searchTerm = signal('');
  selectedCategory = signal('');
  selectedDifficulty = signal('');

  // Computed
  totalPages = computed(() => Math.ceil(this.totalItems() / this.itemsPerPage));

  // Computed signal for available difficulty levels based on user's learning level
  availableDifficultyLevels = computed(() => {
    const userLevel = this.authService.user()?.learning_level;
    const levels = ['beginner', 'intermediate', 'advanced'];

    if (!userLevel) return levels;

    const levelOrder: { [key: string]: number } = {
      beginner: 1,
      intermediate: 2,
      advanced: 3,
    };

    const userLevelOrder = levelOrder[userLevel.toLowerCase()] || 3;

    // Return levels up to and including the user's level
    return levels.filter((level) => levelOrder[level] <= userLevelOrder);
  });

  ngOnInit(): void {
    this.loadVocabulary();
    this.loadProgress();
  }

  private loadVocabulary(): void {
    this.isLoading.set(true);

    const params: VocabularySearchParams = {
      skip: (this.currentPage() - 1) * this.itemsPerPage,
      limit: this.itemsPerPage,
      search: this.searchTerm() || undefined,
      category: this.selectedCategory() || undefined,
      difficulty_level: this.selectedDifficulty() || undefined,
    };

    this.apiService.getVocabulary(params).subscribe({
      next: (response) => {
        this.vocabularyList.set(response.items);
        this.totalItems.set(response.total);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading vocabulary:', error);
        this.isLoading.set(false);
      },
    });
  }

  private loadProgress(): void {
    this.apiService.getProgress().subscribe({
      next: (progress) => {
        this.progress.set(progress);
      },
      error: (error) => {
        console.error('Error loading progress:', error);
      },
    });
  }

  onSearchChange(): void {
    this.currentPage.set(1);
    this.debounceSearch();
  }

  private debounceSearch(): void {
    setTimeout(() => {
      this.loadVocabulary();
    }, 500);
  }

  onFilterChange(): void {
    this.currentPage.set(1);
    this.loadVocabulary();
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadVocabulary();
    }
  }

  getPageNumbers(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];

    let start = Math.max(1, current - 2);
    let end = Math.min(total, current + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  getUserProgress(vocabularyId: number): number {
    const userProgress = this.progress().find(
      (p) => p.content_type === 'vocabulary' && p.content_id === vocabularyId,
    );
    return userProgress ? userProgress.mastery_level : 0;
  }

  getProgressColor(progress: number): string {
    if (progress >= 100) return 'border-green-500 text-green-600 bg-green-50';
    if (progress >= 50) return 'border-yellow-500 text-yellow-600 bg-yellow-50';
    return 'border-gray-300 text-gray-600 bg-gray-50';
  }

  getProgressLabel(progress: number): string {
    if (progress >= 100) return 'Mastered';
    if (progress >= 50) return 'Learning';
    return 'New';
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

  getDifficultyColor(difficulty: string | number): string {
    const mappedDifficulty = this.getDifficultyLabel(difficulty);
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

  viewDetail(vocabularyId: number): void {
    this.router.navigate(['/vocabulary', vocabularyId]);
  }

  markAsLearned(vocabularyId: number): void {
    this.isUpdatingProgress.set(true);

    this.apiService.markAsLearned('vocabulary', vocabularyId).subscribe({
      next: (updatedProgress) => {
        // Update the progress in our local state
        const currentProgress = this.progress();
        const existingIndex = currentProgress.findIndex(
          (p) =>
            p.content_type === 'vocabulary' && p.content_id === vocabularyId,
        );

        if (existingIndex >= 0) {
          currentProgress[existingIndex] = updatedProgress;
        } else {
          currentProgress.push(updatedProgress);
        }

        this.progress.set([...currentProgress]);
        this.isUpdatingProgress.set(false);
      },
      error: (error) => {
        console.error('Error updating progress:', error);
        this.isUpdatingProgress.set(false);
      },
    });
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('');
    this.selectedDifficulty.set('');
    this.currentPage.set(1);
    this.loadVocabulary();
  }

  navigateToCategories(): void {
    this.router.navigate(['/vocabulary']);
  }
}
