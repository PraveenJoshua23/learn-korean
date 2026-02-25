import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { QuoteService, MotivationalQuote } from '../../services/quote.service';
import { Progress, ProgressStats } from '../../models/progress.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-gray-50 pb-12 font-sans">
      <!-- Hero Section -->
      <div
        class="relative bg-gradient-to-br from-primary-600 to-primary-800 text-white overflow-hidden rounded-b-[3rem] shadow-xl mb-12"
      >
        <!-- Decorative Background Elements -->
        <div
          class="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10"
        >
          <div
            class="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white blur-3xl"
          ></div>
          <div
            class="absolute top-1/2 right-0 w-64 h-64 rounded-full bg-korean-red blur-3xl"
          ></div>
          <div
            class="absolute bottom-0 left-1/3 w-80 h-80 rounded-full bg-primary-300 blur-3xl"
          ></div>
        </div>

        <div
          class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24"
        >
          <div
            class="flex flex-col md:flex-row items-center justify-between gap-8"
          >
            <div class="text-center md:text-left z-10">
              <div
                class="inline-block px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-sm font-medium mb-4 border border-white/10"
              >
                👋 Welcome back, Learner!
              </div>
              <h1
                class="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 leading-tight"
              >
                {{ getGreeting() }}
              </h1>
              <p
                class="text-primary-100 text-lg md:text-xl max-w-xl leading-relaxed"
              >
                Ready to level up your Korean skills today? Let's make some
                progress!
              </p>
            </div>

            <!-- Hero Image / Mascot Placeholder -->
            <div class="hidden md:block relative z-10 animate-float">
              <img
                src="assets/img/dash-header.png"
                alt="Korean learning mascot"
                class="w-48 h-48 object-contain rounded-full drop-shadow-2xl"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Container -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-20">
        <!-- Quick Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <!-- Vocabulary Stat -->
          <div
            class="bg-white rounded-3xl p-6 shadow-lg border border-blue-50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
          >
            <div class="flex items-center justify-between mb-4">
              <div
                class="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-2xl text-blue-600"
              >
                📖
              </div>
              <span
                class="text-xs font-bold uppercase tracking-wider text-blue-400 bg-blue-50 px-2 py-1 rounded-lg"
                >Vocabulary</span
              >
            </div>
            <div class="flex items-end gap-2">
              <span class="text-4xl font-extrabold text-gray-900">{{
                vocabularyLearned()
              }}</span>
              <span class="text-gray-500 font-medium mb-1">words</span>
            </div>
            <div
              class="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden"
            >
              <div
                class="bg-blue-500 h-full rounded-full"
                [style.width.%]="vocabularyProgress()"
              ></div>
            </div>
          </div>

          <!-- Grammar Stat -->
          <div
            class="bg-white rounded-3xl p-6 shadow-lg border border-green-50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
          >
            <div class="flex items-center justify-between mb-4">
              <div
                class="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-2xl text-green-600"
              >
                ✍️
              </div>
              <span
                class="text-xs font-bold uppercase tracking-wider text-green-400 bg-green-50 px-2 py-1 rounded-lg"
                >Grammar</span
              >
            </div>
            <div class="flex items-end gap-2">
              <span class="text-4xl font-extrabold text-gray-900">{{
                grammarLearned()
              }}</span>
              <span class="text-gray-500 font-medium mb-1">points</span>
            </div>
            <div
              class="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden"
            >
              <div
                class="bg-green-500 h-full rounded-full"
                [style.width.%]="grammarProgress()"
              ></div>
            </div>
          </div>

          <!-- Streak Stat -->
          <div
            class="bg-white rounded-3xl p-6 shadow-lg border border-orange-50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
          >
            <div class="flex items-center justify-between mb-4">
              <div
                class="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-2xl text-orange-600"
              >
                🔥
              </div>
              <span
                class="text-xs font-bold uppercase tracking-wider text-orange-400 bg-orange-50 px-2 py-1 rounded-lg"
                >Streak</span
              >
            </div>
            <div class="flex items-end gap-2">
              <span class="text-4xl font-extrabold text-gray-900">{{
                authService.currentStreak()
              }}</span>
              <span class="text-gray-500 font-medium mb-1">days</span>
            </div>
            <p class="text-sm text-orange-600 mt-4 font-medium">
              Keep the fire burning! 🔥
            </p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <!-- Left Column: Learning Modules -->
          <div class="lg:col-span-2 space-y-8">
            <h2
              class="text-2xl font-bold text-gray-900 flex items-center gap-2"
            >
              <span class="w-8 h-1 bg-primary-500 rounded-full"></span>
              Start Learning
            </h2>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Learn Vocabulary Card -->
              <a
                routerLink="/vocabulary"
                class="group relative overflow-hidden bg-white rounded-3xl p-8 shadow-md border border-gray-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  class="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-blue-50 rounded-full group-hover:scale-150 transition-transform duration-500 ease-out"
                ></div>
                <div class="relative z-10">
                  <div
                    class="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300"
                  >
                    🔤
                  </div>
                  <h3 class="text-xl font-bold text-gray-900 mb-2">
                    Vocabulary
                  </h3>
                  <p class="text-gray-500 mb-6">
                    Master new words with flashcards and quizzes.
                  </p>
                  <span
                    class="inline-flex items-center font-bold text-blue-600 group-hover:translate-x-2 transition-transform duration-300"
                  >
                    Start Now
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
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                      ></path>
                    </svg>
                  </span>
                </div>
              </a>

              <!-- Study Grammar Card -->
              <a
                routerLink="/grammar"
                class="group relative overflow-hidden bg-white rounded-3xl p-8 shadow-md border border-gray-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  class="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-red-50 rounded-full group-hover:scale-150 transition-transform duration-500 ease-out"
                ></div>
                <div class="relative z-10">
                  <div
                    class="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300"
                  >
                    📚
                  </div>
                  <h3 class="text-xl font-bold text-gray-900 mb-2">Grammar</h3>
                  <p class="text-gray-500 mb-6">
                    Understand the rules and sentence structures.
                  </p>
                  <span
                    class="inline-flex items-center font-bold text-red-600 group-hover:translate-x-2 transition-transform duration-300"
                  >
                    Start Now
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
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                      ></path>
                    </svg>
                  </span>
                </div>
              </a>

              <!-- Practice Chat Card (Full Width) -->
              <a
                routerLink="/chat"
                class="md:col-span-2 group relative overflow-hidden bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl p-8 shadow-lg text-white hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  class="absolute top-0 left-0 w-full h-full bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                ></div>
                <div
                  class="absolute -bottom-12 -right-12 w-64 h-64 bg-white/20 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-500"
                ></div>

                <div
                  class="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6"
                >
                  <div class="flex items-center gap-6">
                    <div
                      class="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-4xl shadow-inner"
                    >
                      🤖
                    </div>
                    <div>
                      <h3 class="text-2xl font-bold mb-2">
                        AI Conversation Practice
                      </h3>
                      <p class="text-indigo-100 text-lg">
                        Chat with our AI tutor to improve your fluency in
                        real-time.
                      </p>
                    </div>
                  </div>
                  <div
                    class="bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold shadow-lg group-hover:scale-105 transition-transform duration-300 whitespace-nowrap"
                  >
                    Chat Now
                  </div>
                </div>
              </a>
            </div>
          </div>

          <!-- Right Column: Sidebar -->
          <div class="space-y-8">
            <!-- Today's Challenge -->
            <div
              class="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-1 shadow-lg transform hover:scale-[1.02] transition-all duration-300"
            >
              <div
                class="bg-gray-900 rounded-[1.4rem] p-6 h-full relative overflow-hidden"
              >
                <div
                  class="absolute top-0 right-0 w-32 h-32 bg-yellow-500/20 rounded-full blur-2xl"
                ></div>
                <div class="relative z-10">
                  <div class="flex items-center justify-between mb-6">
                    <h3
                      class="text-lg font-bold text-white flex items-center gap-2"
                    >
                      <span class="text-2xl">🎯</span> Daily Goal
                    </h3>
                    <span
                      class="bg-yellow-500/20 text-yellow-400 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide"
                      >Active</span
                    >
                  </div>
                  <p class="text-gray-300 mb-6">
                    Complete a mixed practice session to keep your streak alive!
                  </p>
                  <a
                    routerLink="/challenge"
                    class="block w-full bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-bold text-center py-3 rounded-xl transition-colors duration-200"
                  >
                    Start Challenge
                  </a>
                </div>
              </div>
            </div>

            <!-- Daily Quote -->
            <div
              class="bg-white rounded-3xl p-8 shadow-lg border border-gray-100 relative overflow-hidden group hover:shadow-xl transition-all duration-300"
            >
              <div
                class="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-primary-400 to-primary-600"
              ></div>
              <div
                class="text-6xl text-gray-100 font-serif absolute top-4 right-4 opacity-50 group-hover:opacity-100 transition-opacity duration-300"
              >
                "
              </div>

              <h3
                class="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4"
              >
                Daily Inspiration
              </h3>
              <blockquote
                class="text-xl font-medium text-gray-800 mb-4 leading-relaxed relative z-10"
              >
                {{ dailyQuote().text }}
              </blockquote>
              <cite
                class="text-primary-600 font-bold not-italic block text-right"
                >— {{ dailyQuote().author }}</cite
              >
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  authService = inject(AuthService);
  private apiService = inject(ApiService);
  private quoteService = inject(QuoteService);

  // Signals
  progress = signal<Progress[]>([]);
  progressStats = signal<ProgressStats | null>(null);
  isLoading = signal(true);
  dailyQuote = signal<MotivationalQuote>({ text: '', author: '' });

  // Computed
  vocabularyLearned = computed(
    () =>
      this.progress().filter(
        (p) => p.content_type === 'vocabulary' && p.mastery_level >= 80,
      ).length,
  );

  grammarLearned = computed(
    () =>
      this.progress().filter(
        (p) => p.content_type === 'grammar' && p.mastery_level >= 80,
      ).length,
  );

  totalProgress = computed(() => {
    const stats = this.progressStats();
    if (!stats || stats.total_vocabulary + stats.total_grammar === 0) return 0;
    return (
      ((stats.mastered_vocabulary + stats.mastered_grammar) /
        (stats.total_vocabulary + stats.total_grammar)) *
      100
    );
  });

  vocabularyProgress = computed(() => {
    const stats = this.progressStats();
    if (!stats || stats.total_vocabulary === 0) return 0;
    return (stats.mastered_vocabulary / stats.total_vocabulary) * 100;
  });

  grammarProgress = computed(() => {
    const stats = this.progressStats();
    if (!stats || stats.total_grammar === 0) return 0;
    return (stats.mastered_grammar / stats.total_grammar) * 100;
  });

  readonly Math = Math;

  ngOnInit(): void {
    this.loadDashboardData();
    this.loadDailyQuote();
  }

  private loadDashboardData(): void {
    // Load progress data
    this.apiService.getProgress().subscribe({
      next: (progress) => {
        this.progress.set(progress);
      },
      error: (error) => {
        console.error('Error loading progress:', error);
      },
    });

    // Load progress stats
    this.apiService.getProgressStats().subscribe({
      next: (stats) => {
        this.progressStats.set(stats);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading progress stats:', error);
        this.isLoading.set(false);
      },
    });
  }

  private loadDailyQuote(): void {
    const quote = this.quoteService.getDailyQuote();
    this.dailyQuote.set(quote);
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning!';
    if (hour < 18) return 'Good afternoon!';
    return 'Good evening!';
  }
}
