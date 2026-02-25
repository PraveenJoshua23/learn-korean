import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { FSRSService } from '../../../services/fsrs.service';
import {
  ContentType,
  SessionType,
  StartStudySessionRequest,
} from '../../../models/fsrs.model';

interface VocabularyCategory {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  word_count: number;
  completed_count: number;
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
}

@Component({
  selector: 'app-vocabulary-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Header -->
        <div class="mb-8">
          <a
            routerLink="/dashboard"
            class="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors mb-4"
          >
            <svg
              class="w-4 h-4 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 19l-7-7 7-7"
              ></path>
            </svg>
            Back to Dashboard
          </a>
          <h1 class="text-3xl font-bold text-gray-900 mb-2">
            Vocabulary Categories
          </h1>
          <p class="text-gray-600">
            Choose a category to start learning Korean vocabulary
          </p>
        </div>

        <!-- Search Bar with Filter Icon -->
        <div class="bg-white rounded-xl shadow-md mb-8">
          <div class="relative">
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
              placeholder="Search categories..."
              class="block w-full pl-10 pr-16 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-lg"
            />
            <div class="absolute inset-y-0 right-0 pr-3 flex items-center">
              <button
                (click)="showFilterDialog.set(true)"
                class="relative p-2 text-gray-400 hover:text-primary-600 transition-colors duration-200 rounded-lg hover:bg-gray-100"
                title="Open Filters"
              >
                <svg
                  class="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                  ></path>
                </svg>
                @if (activeFilterCount() > 0) {
                  <span
                    class="absolute -top-1 -right-1 bg-primary-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
                  >
                    {{ activeFilterCount() }}
                  </span>
                }
              </button>
            </div>
          </div>
        </div>

        <!-- Filter Dialog -->
        @if (showFilterDialog()) {
          <div
            class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
            (click)="showFilterDialog.set(false)"
          >
            <div
              class="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              (click)="$event.stopPropagation()"
            >
              <!-- Dialog Header -->
              <div
                class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between"
              >
                <div>
                  <h2 class="text-xl font-bold text-gray-900">
                    Filters & Sorting
                  </h2>
                  <p class="text-sm text-gray-500 mt-1">
                    Customize your category view
                  </p>
                </div>
                <button
                  (click)="showFilterDialog.set(false)"
                  class="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  <svg
                    class="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M6 18L18 6M6 6l12 12"
                    ></path>
                  </svg>
                </button>
              </div>

              <!-- Dialog Content -->
              <div class="px-6 py-6">
                <!-- Filters Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <!-- Difficulty Level Filter -->
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2"
                      >Difficulty Level</label
                    >
                    <select
                      [(ngModel)]="selectedDifficultyLevel"
                      (ngModelChange)="onDifficultyFilterChange($event)"
                      class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="all">All Levels</option>
                      @for (level of availableDifficultyLevels(); track level) {
                        <option [value]="level">{{ level.charAt(0).toUpperCase() + level.slice(1) }}</option>
                      }
                    </select>
                  </div>

                  <!-- Completion Status Filter -->
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2"
                      >Progress Status</label
                    >
                    <select
                      [(ngModel)]="selectedCompletionStatus"
                      (ngModelChange)="onCompletionFilterChange($event)"
                      class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="all">All Status</option>
                      <option value="not-started">Not Started</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <!-- Sort By -->
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2"
                      >Sort By</label
                    >
                    <select
                      [(ngModel)]="sortBy"
                      (ngModelChange)="onSortChange($event)"
                      class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="name">Name</option>
                      <option value="difficulty">Difficulty</option>
                      <option value="progress">Progress</option>
                      <option value="word-count">Word Count</option>
                    </select>
                  </div>

                  <!-- Items Per Page -->
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2"
                      >Items Per Page</label
                    >
                    <select
                      [(ngModel)]="itemsPerPage"
                      (ngModelChange)="changeItemsPerPage(+$event)"
                      class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="3">3</option>
                      <option value="6">6</option>
                      <option value="9">9</option>
                      <option value="12">12</option>
                    </select>
                  </div>
                </div>

                <!-- Sort Order Toggle -->
                <div class="mb-6 p-4 bg-gray-50 rounded-lg">
                  <label class="block text-sm font-medium text-gray-700 mb-3"
                    >Sort Order</label
                  >
                  <button
                    (click)="onSortChange(sortBy())"
                    class="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                  >
                    @if (sortOrder() === 'asc') {
                      <svg
                        class="h-5 w-5 text-gray-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M5 15l7-7 7 7"
                        ></path>
                      </svg>
                      <span class="text-gray-700">Ascending</span>
                    } @else {
                      <svg
                        class="h-5 w-5 text-gray-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M19 9l-7 7-7-7"
                        ></path>
                      </svg>
                      <span class="text-gray-700">Descending</span>
                    }
                  </button>
                </div>

                <!-- Results Info -->
                <div
                  class="mb-6 p-4 bg-primary-50 border border-primary-200 rounded-lg"
                >
                  <div class="flex items-center space-x-2 text-primary-700">
                    <svg
                      class="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      ></path>
                    </svg>
                    <span class="font-medium"
                      >Showing {{ totalItems() }} categories</span
                    >
                  </div>
                </div>
              </div>

              <!-- Dialog Footer -->
              <div
                class="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-between"
              >
                <button
                  (click)="clearAllFilters()"
                  class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  Clear All Filters
                </button>
                <button
                  (click)="showFilterDialog.set(false)"
                  class="px-6 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors duration-200"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        }

        <!-- Quick Actions -->
        <div class="mb-8">
          <div class="flex flex-wrap gap-4">
            <button
              (click)="viewAllVocabularies()"
              class="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-all duration-200 font-medium"
            >
              📚 View All Vocabularies
            </button>
            <button
              (click)="viewStudyPlan()"
              class="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-all duration-200 font-medium"
            >
              📋 Study Plan
            </button>
            <button
              (click)="viewProgress()"
              class="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-all duration-200 font-medium"
            >
              📊 Progress Report
            </button>
          </div>
        </div>

        <!-- Categories Grid -->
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
            <p class="text-gray-600">Loading categories...</p>
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (category of paginatedCategories(); track category.id) {
              <div
                (click)="navigateToCategory(category.id)"
                class="relative overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:scale-105 group"
                [style.background]="category.color"
              >
                <!-- Background Pattern -->
                <div class="absolute inset-0 opacity-10">
                  <svg width="100%" height="100%" class="w-full h-full">
                    <defs>
                      <pattern
                        id="grid-{{ category.id }}"
                        width="20"
                        height="20"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M 20 0 L 0 0 0 20"
                          fill="none"
                          stroke="white"
                          stroke-width="1"
                        />
                      </pattern>
                    </defs>
                    <rect
                      width="100%"
                      height="100%"
                      [attr.fill]="'url(#grid-' + category.id + ')'"
                    />
                  </svg>
                </div>

                <!-- Content -->
                <div class="relative p-6 h-48">
                  <!-- Category Badge -->
                  <div class="flex justify-between items-start">
                    <span
                      class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white bg-opacity-20 text-white uppercase tracking-wide"
                    >
                      {{ getDifficultyLabel(category.difficulty_level) }}
                    </span>
                    <div class="text-3xl">{{ category.icon }}</div>
                  </div>

                  <!-- Title and Description -->
                  <div class="mb-4">
                    <h3
                      class="text-xl font-bold text-white mb-2 group-hover:text-opacity-90 transition-all"
                    >
                      {{ category.name }}
                    </h3>
                    <p class="text-white text-opacity-80 text-sm line-clamp-2">
                      {{ category.description }}
                    </p>
                  </div>

                  <!-- Progress and Stats -->
                  <div class="absolute bottom-4 left-6 right-6">
                    <div class="flex justify-between items-center mb-2">
                      <span class="text-white text-sm opacity-90">
                        {{ category.completed_count }}/{{ category.word_count }}
                        words
                      </span>
                      <span class="text-white text-sm opacity-90">
                        {{
                          getProgressPercentage(
                            category.completed_count,
                            category.word_count
                          )
                        }}%
                      </span>
                    </div>

                    <!-- Progress Bar -->
                    <div class="w-full bg-white bg-opacity-20 rounded-full h-2">
                      <div
                        class="bg-white rounded-full h-2 transition-all duration-300"
                        [style.width.%]="
                          getProgressPercentage(
                            category.completed_count,
                            category.word_count
                          )
                        "
                      ></div>
                    </div>
                  </div>

                  <!-- Study Button -->
                  <!-- <div class="absolute bottom-4 left-6 right-6">
                    <button
                      (click)="startStudySession(category.id, $event)"
                      class="w-full bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 backdrop-blur-sm border border-white border-opacity-30"
                    >
                      🧠 Study Category
                    </button>
                  </div> -->
                </div>

                <!-- Hover Effect -->
                <div
                  class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300"
                ></div>
              </div>
            }
          </div>
        }

        <!-- Pagination Controls -->
        @if (!isLoading() && totalPages() > 1) {
          <div
            class="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <!-- Page Info -->
            <div class="text-sm text-gray-600">
              Showing {{ (currentPage() - 1) * itemsPerPage() + 1 }} to
              {{ Math.min(currentPage() * itemsPerPage(), totalItems()) }} of
              {{ totalItems() }} categories
            </div>

            <!-- Pagination Buttons -->
            <div class="flex items-center space-x-2">
              <!-- Previous Button -->
              <button
                (click)="previousPage()"
                [disabled]="currentPage() === 1"
                class="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                ← Previous
              </button>

              <!-- Page Numbers -->
              @for (page of getPageNumbers(); track page) {
                <button
                  (click)="goToPage(page)"
                  [class]="
                    page === currentPage()
                      ? 'px-3 py-2 text-sm font-medium text-white bg-primary-600 border border-primary-600 rounded-lg'
                      : 'px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-700 transition-all duration-200'
                  "
                >
                  {{ page }}
                </button>
              }

              <!-- Next Button -->
              <button
                (click)="nextPage()"
                [disabled]="currentPage() === totalPages()"
                class="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                Next →
              </button>
            </div>
          </div>
        }

        <!-- Empty State -->
        @if (!isLoading() && totalItems() === 0) {
          <div class="text-center py-12">
            <div class="text-6xl mb-4">🔍</div>
            <h3 class="text-lg font-medium text-gray-900 mb-2">
              No categories found
            </h3>
            <p class="text-gray-600 mb-4">
              Try adjusting your search criteria or filters.
            </p>
            <button
              (click)="clearAllFilters()"
              class="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-all duration-200"
            >
              Clear All Filters
            </button>
          </div>
        }
      </div>
    </div>
  `,
})
export class VocabularyCategoriesComponent implements OnInit {
  private apiService = inject(ApiService);
  private fsrsService = inject(FSRSService);
  private router = inject(Router);
  private authService = inject(AuthService);

  // Signals
  categories = signal<VocabularyCategory[]>([]);
  searchTerm = signal('');
  isLoading = signal(true);
  showFilterDialog = signal(false);

  // Filter signals
  selectedDifficultyLevel = signal<string>('all');
  selectedCompletionStatus = signal<string>('all');
  sortBy = signal<string>('name');
  sortOrder = signal<'asc' | 'desc'>('asc');

  // Pagination signals
  currentPage = signal(1);
  itemsPerPage = signal(9);

  // Computed signal for active filter count
  activeFilterCount = computed(() => {
    let count = 0;
    if (this.selectedDifficultyLevel() !== 'all') count++;
    if (this.selectedCompletionStatus() !== 'all') count++;
    if (this.sortBy() !== 'name' || this.sortOrder() !== 'asc') count++;
    if (this.itemsPerPage() !== 9) count++;
    return count;
  });

  // Computed signal for available difficulty levels based on user's learning level
  availableDifficultyLevels = computed(() => {
    const userLevel = this.authService.user()?.learning_level;
    const levels = ['beginner', 'intermediate', 'advanced'];

    if (!userLevel) return levels;

    const levelOrder: { [key: string]: number } = {
      beginner: 1,
      intermediate: 2,
      advanced: 3
    };

    const userLevelOrder = levelOrder[userLevel.toLowerCase()] || 3;

    // Return levels up to and including the user's level
    return levels.filter(level => levelOrder[level] <= userLevelOrder);
  });

  // Computed
  filteredAndSortedCategories = computed(() => {
    let filtered = this.categories();

    // Apply search filter
    const search = this.searchTerm().toLowerCase();
    if (search) {
      filtered = filtered.filter(
        (category) =>
          category.name.toLowerCase().includes(search) ||
          category.description.toLowerCase().includes(search) ||
          category.difficulty_level.toLowerCase().includes(search),
      );
    }

    // Apply difficulty level filter
    const difficultyLevel = this.selectedDifficultyLevel();
    if (difficultyLevel !== 'all') {
      filtered = filtered.filter(
        (category) => category.difficulty_level === difficultyLevel,
      );
    }

    // Apply completion status filter
    const completionStatus = this.selectedCompletionStatus();
    if (completionStatus !== 'all') {
      filtered = filtered.filter((category) => {
        const progressPercentage = this.getProgressPercentage(
          category.completed_count,
          category.word_count,
        );
        switch (completionStatus) {
          case 'not-started':
            return progressPercentage === 0;
          case 'in-progress':
            return progressPercentage > 0 && progressPercentage < 100;
          case 'completed':
            return progressPercentage === 100;
          default:
            return true;
        }
      });
    }

    // Apply sorting
    const sortField = this.sortBy();
    const order = this.sortOrder();

    filtered.sort((a, b) => {
      let aValue: any, bValue: any;

      switch (sortField) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'difficulty':
          const difficultyOrder = { beginner: 1, intermediate: 2, advanced: 3 };
          aValue = difficultyOrder[a.difficulty_level];
          bValue = difficultyOrder[b.difficulty_level];
          break;
        case 'progress':
          aValue = this.getProgressPercentage(a.completed_count, a.word_count);
          bValue = this.getProgressPercentage(b.completed_count, b.word_count);
          break;
        case 'word-count':
          aValue = a.word_count;
          bValue = b.word_count;
          break;
        default:
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
      }

      if (aValue < bValue) return order === 'asc' ? -1 : 1;
      if (aValue > bValue) return order === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  });

  // Paginated categories
  paginatedCategories = computed(() => {
    const filtered = this.filteredAndSortedCategories();
    const page = this.currentPage();
    const perPage = this.itemsPerPage();

    const startIndex = (page - 1) * perPage;
    const endIndex = startIndex + perPage;

    return filtered.slice(startIndex, endIndex);
  });

  // Pagination info
  totalPages = computed(() => {
    const total = this.filteredAndSortedCategories().length;
    const perPage = this.itemsPerPage();
    return Math.ceil(total / perPage);
  });

  totalItems = computed(() => this.filteredAndSortedCategories().length);

  // Make Math available in template
  Math = Math;

  ngOnInit(): void {
    this.loadCategories();
  }

  private loadCategories(): void {
    this.isLoading.set(true);

    // Try to load from API first, fallback to mock data
    this.apiService.getVocabularyCategories().subscribe({
      next: (categories) => {
        this.categories.set(categories);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.log('API not available, using mock data:', error);
        // Fallback to mock data
        this.loadMockCategories();
      },
    });
  }

  private loadMockCategories(): void {
    // Mock categories removed - using real API data
    this.isLoading.set(false);
  }

  onSearchChange(): void {
    // No need to reload data, computed signal handles filtering
  }

  clearSearch(): void {
    this.searchTerm.set('');
  }

  // Filter methods
  onDifficultyFilterChange(difficulty: string): void {
    this.selectedDifficultyLevel.set(difficulty);
    this.resetPagination();
  }

  onCompletionFilterChange(status: string): void {
    this.selectedCompletionStatus.set(status);
    this.resetPagination();
  }

  onSortChange(sortField: string): void {
    if (this.sortBy() === sortField) {
      // Toggle sort order if same field
      this.sortOrder.set(this.sortOrder() === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new sort field with ascending order
      this.sortBy.set(sortField);
      this.sortOrder.set('asc');
    }
    this.resetPagination();
  }

  clearAllFilters(): void {
    this.searchTerm.set('');
    this.selectedDifficultyLevel.set('all');
    this.selectedCompletionStatus.set('all');
    this.sortBy.set('name');
    this.sortOrder.set('asc');
    this.resetPagination();
  }

  // Pagination methods
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.set(this.currentPage() - 1);
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.set(this.currentPage() + 1);
    }
  }

  changeItemsPerPage(itemsPerPage: number): void {
    this.itemsPerPage.set(itemsPerPage);
    this.resetPagination();
  }

  private resetPagination(): void {
    this.currentPage.set(1);
  }

  // Helper methods
  getPageNumbers(): number[] {
    const totalPages = this.totalPages();
    const currentPage = this.currentPage();
    const pages: number[] = [];

    // Show up to 5 page numbers with current page in the middle when possible
    const maxPages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxPages / 2));
    let endPage = Math.min(totalPages, startPage + maxPages - 1);

    // Adjust start page if we're near the end
    if (endPage - startPage + 1 < maxPages) {
      startPage = Math.max(1, endPage - maxPages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }

  getProgressPercentage(completed: number, total: number): number {
    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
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

  navigateToCategory(categoryId: string): void {
    this.router.navigate(['/vocabulary/category', categoryId]);
  }

  viewAllVocabularies(): void {
    this.router.navigate(['/vocabulary/all']);
  }

  viewStudyPlan(): void {
    // Navigate to study plan page
    this.router.navigate(['/vocabulary/study-plan']);
  }

  viewProgress(): void {
    // Navigate to progress page
    this.router.navigate(['/vocabulary/progress']);
  }

  startStudySession(categoryId: string, event: Event): void {
    // Prevent the category card click event
    event.stopPropagation();

    const request: StartStudySessionRequest = {
      content_type: ContentType.VOCABULARY,
      session_type: SessionType.MIXED,
      max_new_cards: 10,
      max_review_cards: 50,
      categories: [categoryId],
    };

    this.fsrsService.startStudySession(request).subscribe({
      next: (response) => {
        if (response.cards.length === 0) {
          alert(
            'No cards available for study in this category. Try browsing the category first to add cards to your study queue.',
          );
          return;
        }

        // Navigate to study session
        this.router.navigate(['/study/session'], {
          queryParams: {
            content_type: 'vocabulary',
            session_type: 'mixed',
            category: categoryId,
          },
        });
      },
      error: (error) => {
        console.error('Error starting study session:', error);
        alert('Failed to start study session. Please try again.');
      },
    });
  }
}
