import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Grammar } from '../../../models/grammar.model';

@Component({
  selector: 'app-grammar-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
          <h1 class="text-3xl font-bold text-gray-900 mb-2">Grammar</h1>

          <p class="text-gray-600">
            Master Korean grammar rules and structures
          </p>
        </div>

        <!-- Category Tabs -->
        <div class="mb-8">
          <div class="flex flex-wrap gap-2">
            <button
              (click)="setCategory('')"
              [class]="
                selectedCategory() === ''
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-200'
              "
              class="px-4 py-2 rounded-lg font-medium transition-all duration-200"
            >
              All Categories
            </button>
            <button
              (click)="setCategory('particles')"
              [class]="
                selectedCategory() === 'particles'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-200'
              "
              class="px-4 py-2 rounded-lg font-medium transition-all duration-200"
            >
              Particles
            </button>
            <button
              (click)="setCategory('verb_conjugation')"
              [class]="
                selectedCategory() === 'verb_conjugation'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-200'
              "
              class="px-4 py-2 rounded-lg font-medium transition-all duration-200"
            >
              Verb Conjugation
            </button>
            <button
              (click)="setCategory('sentence_structure')"
              [class]="
                selectedCategory() === 'sentence_structure'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-200'
              "
              class="px-4 py-2 rounded-lg font-medium transition-all duration-200"
            >
              Sentence Structure
            </button>
          </div>
        </div>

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
            <p class="text-gray-600">Loading grammar rules...</p>
          </div>
        } @else {
          <div class="space-y-6">
            @for (grammar of grammarList(); track grammar.id) {
              <div class="bg-white rounded-xl shadow-md overflow-hidden">
                <div class="p-6">
                  <div class="flex justify-between items-start mb-4">
                    <div class="flex-1">
                      <h3 class="text-xl font-bold text-gray-900 mb-2">
                        {{ grammar.title }}
                      </h3>
                      <div class="flex items-center space-x-4">
                        <span
                          class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {{ grammar.category }}
                        </span>
                        <span
                          class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium {{
                            getDifficultyColor(grammar.difficulty_level)
                          }}"
                        >
                          {{ getDifficultyLabel(grammar.difficulty_level) }}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p class="text-gray-700 mb-4">{{ grammar.explanation }}</p>

                  @if (grammar.examples && grammar.examples.length > 0) {
                    <div class="bg-gray-50 rounded-lg p-4 mb-4">
                      <h4 class="font-medium text-gray-900 mb-2">Examples:</h4>
                      <div class="space-y-2">
                        @for (
                          example of grammar.examples.slice(0, 2);
                          track example
                        ) {
                          <p class="text-sm text-gray-700 font-korean">
                            {{ example }}
                          </p>
                        }
                      </div>
                    </div>
                  }

                  <button
                    (click)="viewDetail(grammar.id)"
                    class="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-all duration-200 active:scale-95"
                  >
                    Learn More
                  </button>
                </div>
              </div>
            }
          </div>
        }

        @if (!isLoading() && grammarList().length === 0) {
          <div class="text-center py-12">
            <div class="text-6xl mb-4">📝</div>
            <h3 class="text-lg font-medium text-gray-900 mb-2">
              No grammar rules found
            </h3>
            <p class="text-gray-600">Try selecting a different category.</p>
          </div>
        }
      </div>
    </div>
  `,
})
export class GrammarListComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private router = inject(Router);

  allGrammarList = signal<Grammar[]>([]);
  selectedCategory = signal('');
  isLoading = signal(true);

  // Computed filtered grammar list based on user level and category
  grammarList = computed(() => {
    const allGrammar = this.allGrammarList();
    const category = this.selectedCategory();
    const userLevel = this.authService.user()?.learning_level;

    let filtered = allGrammar;

    // Filter by category
    if (category) {
      filtered = filtered.filter((grammar) => grammar.category === category);
    }

    // Filter by user learning level
    if (userLevel) {
      filtered = filtered.filter((grammar) =>
        this.shouldShowForUserLevel(grammar.difficulty_level, userLevel),
      );
    }

    return filtered;
  });

  ngOnInit(): void {
    this.loadGrammar();
  }

  private loadGrammar(): void {
    this.isLoading.set(true);

    // Load all grammar items (no category filter in API call)
    this.apiService.getGrammar({}).subscribe({
      next: (response) => {
        this.allGrammarList.set(response);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading grammar:', error);
        this.isLoading.set(false);
      },
    });
  }

  setCategory(category: string): void {
    this.selectedCategory.set(category);
    // No need to reload data - computed signal will handle filtering
  }

  shouldShowForUserLevel(
    grammarDifficulty: string | number,
    userLevel: string,
  ): boolean {
    const mappedDifficulty = this.getDifficultyLabel(grammarDifficulty);
    const mappedUserLevel = this.getDifficultyLabel(userLevel);

    // Define level hierarchy: beginner < intermediate < advanced
    const levelOrder = { beginner: 1, intermediate: 2, advanced: 3 };

    const grammarLevel =
      levelOrder[mappedDifficulty as keyof typeof levelOrder] || 1;
    const maxUserLevel =
      levelOrder[mappedUserLevel as keyof typeof levelOrder] || 1;

    // Show content that is at or below user's level
    return grammarLevel <= maxUserLevel;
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

  viewDetail(grammarId: number): void {
    this.router.navigate(['/grammar', grammarId]);
  }
}
