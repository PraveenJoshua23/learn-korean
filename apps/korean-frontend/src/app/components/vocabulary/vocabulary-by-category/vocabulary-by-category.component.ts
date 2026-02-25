import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { AdminService, Category } from '../../../services/admin.service';
import {
  Vocabulary,
  VocabularySearchParams,
} from '../../../models/vocabulary.model';
import { Progress } from '../../../models/progress.model';

@Component({
  selector: 'app-vocabulary-by-category',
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
                <span class="ml-4 text-gray-700 font-medium">{{
                  getCategoryName()
                }}</span>
              </li>
            </ol>
          </nav>

          <h1 class="text-3xl font-bold text-gray-900 mb-2">
            {{ getCategoryName() }} Vocabulary
          </h1>
          <p class="text-gray-600">{{ getCategoryDescription() }}</p>
        </div>

        <!-- Compact Stats Bar -->
        <div class="bg-white rounded-lg shadow-sm border p-4 mb-6">
          <div class="flex items-center justify-between">
            <!-- Progress Info -->
            <div class="flex items-center space-x-6">
              <div class="flex items-center text-sm text-gray-600">
                <span class="font-medium text-gray-900">{{
                  getCompletedCount()
                }}</span>
                <span class="mx-1">/</span>
                <span>{{ vocabularyList().length }} completed</span>
              </div>
              <div class="flex items-center space-x-2">
                <div class="w-24 bg-gray-200 rounded-full h-2">
                  <div
                    class="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-300"
                    [style.width.%]="getProgressPercentage()"
                  ></div>
                </div>
                <span class="text-sm font-medium text-green-600"
                  >{{ getProgressPercentage() }}%</span
                >
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex items-center space-x-2">
              <button
                class="text-sm text-gray-600 hover:text-gray-900 px-3 py-1 rounded hover:bg-gray-100 transition-colors"
              >
                📊 Stats
              </button>
              <button
                class="text-sm text-primary-600 hover:text-primary-700 px-3 py-1 rounded hover:bg-primary-50 transition-colors"
              >
                🎯 Practice
              </button>
            </div>
          </div>
        </div>

        <!-- Quick Search and Filter -->
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center space-x-4 flex-1">
            <!-- Search Input -->
            <div class="relative flex-1 max-w-md">
              <div
                class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
              >
                <svg
                  class="h-5 w-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  ></path>
                </svg>
              </div>
              <input
                type="text"
                [(ngModel)]="searchTerm"
                (ngModelChange)="onSearchChange()"
                placeholder="Search vocabulary..."
                class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <!-- Difficulty Filter -->
            <select
              [(ngModel)]="selectedDifficulty"
              (ngModelChange)="onFilterChange()"
              class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
            >
              <option value="">All Levels</option>
              @for (level of availableDifficultyLevels(); track level) {
                <option [value]="level">
                  {{ level.charAt(0).toUpperCase() + level.slice(1) }}
                </option>
              }
            </select>
          </div>

          <!-- View Options -->
          <div class="flex items-center space-x-2">
            <button
              class="p-2 text-gray-400 hover:text-gray-600 rounded"
              title="Grid View"
            >
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                ></path>
              </svg>
            </button>
            <button
              class="p-2 text-gray-400 hover:text-gray-600 rounded"
              title="List View"
            >
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                  clip-rule="evenodd"
                ></path>
              </svg>
            </button>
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
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
export class VocabularyByCategoryComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private adminService = inject(AdminService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Signals
  vocabularyList = signal<Vocabulary[]>([]);
  progress = signal<Progress[]>([]);
  categories = signal<Category[]>([]);
  currentCategory = signal<Category | null>(null);
  isLoading = signal(true);
  isUpdatingProgress = signal(false);
  categoryId = signal<string>('');

  // Filter signals
  searchTerm = signal('');
  selectedDifficulty = signal('');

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
    this.route.params.subscribe((params) => {
      this.categoryId.set(params['id']);
      this.loadVocabulary();
    });
    this.loadProgress();
    this.loadCategories();
  }

  private loadVocabulary(): void {
    this.isLoading.set(true);

    const params: VocabularySearchParams = {
      category: this.categoryId(),
      search: this.searchTerm() || undefined,
      difficulty_level: this.selectedDifficulty() || undefined,
    };

    this.apiService.getVocabulary(params).subscribe({
      next: (response) => {
        this.vocabularyList.set(response.items);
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

  private loadCategories(): void {
    this.adminService.getCategories('vocabulary').subscribe({
      next: (categories) => {
        this.categories.set(categories);
        // Find current category by name (case-insensitive)
        const currentCat = categories.find(
          (cat) => cat.name.toLowerCase() === this.categoryId().toLowerCase(),
        );
        this.currentCategory.set(currentCat || null);
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      },
    });
  }

  getCategoryName(): string {
    const currentCat = this.currentCategory();
    return currentCat ? currentCat.name : 'Unknown Category';
  }

  getCategoryDescription(): string {
    const currentCat = this.currentCategory();
    return currentCat ? currentCat.description : 'Category vocabulary';
  }

  getCompletedCount(): number {
    return this.vocabularyList().filter(
      (vocab) => this.getUserProgress(vocab.id) >= 100,
    ).length;
  }

  getInProgressCount(): number {
    return this.vocabularyList().filter((vocab) => {
      const progress = this.getUserProgress(vocab.id);
      return progress > 0 && progress < 100;
    }).length;
  }

  getProgressPercentage(): number {
    const total = this.vocabularyList().length;
    if (total === 0) return 0;
    const completed = this.getCompletedCount();
    return Math.round((completed / total) * 100);
  }

  onSearchChange(): void {
    this.debounceSearch();
  }

  private debounceSearch(): void {
    setTimeout(() => {
      this.loadVocabulary();
    }, 500);
  }

  onFilterChange(): void {
    this.loadVocabulary();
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
    // Pass the current category as a query parameter for smart back navigation
    const categoryName = this.categoryId();
    this.router.navigate(['/vocabulary', vocabularyId], {
      queryParams: { category: categoryName },
    });
  }

  markAsLearned(vocabularyId: number): void {
    this.isUpdatingProgress.set(true);

    this.apiService.markAsLearned('vocabulary', vocabularyId).subscribe({
      next: (updatedProgress) => {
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
    this.selectedDifficulty.set('');
    this.loadVocabulary();
  }

  navigateToCategories(): void {
    this.router.navigate(['/vocabulary']);
  }
}
