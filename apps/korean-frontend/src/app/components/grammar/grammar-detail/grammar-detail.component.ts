import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Grammar } from '../../../models/grammar.model';

@Component({
  selector: 'app-grammar-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="mb-6">
          <a 
            routerLink="/grammar"
            class="inline-flex items-center text-primary-600 hover:text-primary-700 transition-colors duration-200"
          >
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
            Back to Grammar
          </a>
        </div>

        @if (isLoading()) {
          <div class="text-center py-12">
            <svg class="animate-spin h-8 w-8 text-primary-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p class="text-gray-600">Loading grammar details...</p>
          </div>
        } @else if (grammar()) {
          <div class="bg-white rounded-xl shadow-lg overflow-hidden">
            <div class="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-8">
              <h1 class="text-3xl font-bold mb-4">{{ grammar()!.title }}</h1>
              <div class="flex space-x-4">
                <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white bg-opacity-20">
                  {{ grammar()!.category }}
                </span>
                <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white bg-opacity-20">
                  {{ getDifficultyLabel(grammar()!.difficulty_level) }}
                </span>
              </div>
            </div>

            <div class="p-8">
              <div class="mb-8">
                <h2 class="text-xl font-semibold text-gray-900 mb-4">Explanation</h2>
                <div class="prose prose-lg text-gray-700">
                  <p>{{ grammar()!.explanation }}</p>
                </div>
              </div>

              @if (grammar()!.examples && grammar()!.examples.length > 0) {
                <div class="mb-8">
                  <h2 class="text-xl font-semibold text-gray-900 mb-4">Examples</h2>
                  <div class="space-y-4">
                    @for (example of grammar()!.examples; track example) {
                      <div class="bg-gray-50 rounded-lg p-4 border-l-4 border-blue-500">
                        <p class="text-gray-800 font-korean text-lg">{{ example }}</p>
                      </div>
                    }
                  </div>
                </div>
              }

              <div class="flex space-x-4">
                <button
                  (click)="markAsLearned()"
                  class="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-all duration-200 active:scale-95"
                >
                  Mark as Learned
                </button>
                <button
                  (click)="addToReview()"
                  class="bg-yellow-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-yellow-700 transition-all duration-200 active:scale-95"
                >
                  Add to Review
                </button>
              </div>
            </div>
          </div>
        } @else {
          <div class="text-center py-12">
            <div class="text-6xl mb-4">😕</div>
            <h3 class="text-lg font-medium text-gray-900 mb-2">Grammar rule not found</h3>
            <a 
              routerLink="/grammar"
              class="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-all duration-200"
            >
              Back to Grammar List
            </a>
          </div>
        }
      </div>
    </div>
  `
})
export class GrammarDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private apiService = inject(ApiService);
  private authService = inject(AuthService);

  grammar = signal<Grammar | null>(null);
  isLoading = signal(true);

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = parseInt(params['id']);
      if (id) {
        this.loadGrammar(id);
      }
    });
  }

  private loadGrammar(id: number): void {
    this.isLoading.set(true);
    
    this.apiService.getGrammarItem(id).subscribe({
      next: (grammar) => {
        const userLevel = this.authService.user()?.learning_level;
        
        // Check if user has access to this grammar level
        if (userLevel && !this.shouldShowForUserLevel(grammar.difficulty_level, userLevel)) {
          // Redirect to grammar list if user doesn't have access
          this.router.navigate(['/grammar']);
          return;
        }
        
        this.grammar.set(grammar);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading grammar:', error);
        this.isLoading.set(false);
      }
    });
  }

  shouldShowForUserLevel(grammarDifficulty: string | number, userLevel: string): boolean {
    const mappedDifficulty = this.getDifficultyLabel(grammarDifficulty);
    const mappedUserLevel = this.getDifficultyLabel(userLevel);
    
    // Define level hierarchy: beginner < intermediate < advanced
    const levelOrder = { 'beginner': 1, 'intermediate': 2, 'advanced': 3 };
    
    const grammarLevel = levelOrder[mappedDifficulty as keyof typeof levelOrder] || 1;
    const maxUserLevel = levelOrder[mappedUserLevel as keyof typeof levelOrder] || 1;
    
    // Show content that is at or below user's level
    return grammarLevel <= maxUserLevel;
  }

  getDifficultyLabel(difficulty: string | number): string {
    const labels: { [key: string]: string } = {
      '1': 'beginner',
      '2': 'intermediate', 
      '3': 'advanced',
      'beginner': 'beginner',
      'intermediate': 'intermediate',
      'advanced': 'advanced'
    };
    return labels[difficulty.toString()] || difficulty.toString();
  }

  markAsLearned(): void {
    const grammar = this.grammar();
    if (!grammar) return;

    this.apiService.markAsLearned('grammar', grammar.id).subscribe({
      next: () => {
        // Handle success
      },
      error: (error) => {
        console.error('Error marking as learned:', error);
      }
    });
  }

  addToReview(): void {
    const grammar = this.grammar();
    if (!grammar) return;

    this.apiService.markAsReviewing('grammar', grammar.id).subscribe({
      next: () => {
        // Handle success
      },
      error: (error) => {
        console.error('Error adding to review:', error);
      }
    });
  }
}