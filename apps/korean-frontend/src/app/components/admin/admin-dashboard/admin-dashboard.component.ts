import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <header class="bg-white shadow-sm border-b">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center py-6">
            <div class="flex items-center space-x-4">
              <h1 class="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            </div>
            <button
              (click)="goToDashboard()"
              class="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
            >
              ← Back to App
            </button>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <!-- Stats Overview -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-6">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <span class="text-3xl">📚</span>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">
                      Total Vocabulary
                    </dt>
                    <dd class="text-3xl font-bold text-gray-900">1,247</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-6">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <span class="text-3xl">⚡</span>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">
                      Grammar Rules
                    </dt>
                    <dd class="text-3xl font-bold text-gray-900">89</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-6">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <span class="text-3xl">👥</span>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">
                      Active Users
                    </dt>
                    <dd class="text-3xl font-bold text-gray-900">2,389</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-6">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <span class="text-3xl">🏷️</span>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">
                      Categories
                    </dt>
                    <dd class="text-3xl font-bold text-gray-900">15</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Management Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <!-- Vocabulary Management -->
          <div
            class="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow"
          >
            <div class="p-6">
              <div class="flex items-center mb-4">
                <div
                  class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4"
                >
                  <span class="text-2xl">📖</span>
                </div>
                <h3 class="text-xl font-semibold text-gray-900">
                  Vocabulary Management
                </h3>
              </div>
              <p class="text-gray-600 mb-6">
                Add, edit, and organize vocabulary words. Import from CSV files.
              </p>
              <div class="space-y-3">
                <button
                  (click)="navigateToVocabularyManagement()"
                  class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Manage Vocabulary
                </button>
                <button
                  (click)="openCSVImport('vocabulary')"
                  class="w-full px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  Import CSV
                </button>
              </div>
            </div>
          </div>

          <!-- Grammar Management -->
          <div
            class="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow"
          >
            <div class="p-6">
              <div class="flex items-center mb-4">
                <div
                  class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4"
                >
                  <span class="text-2xl">⚡</span>
                </div>
                <h3 class="text-xl font-semibold text-gray-900">
                  Grammar Management
                </h3>
              </div>
              <p class="text-gray-600 mb-6">
                Create and organize grammar rules, explanations, and examples.
              </p>
              <div class="space-y-3">
                <button
                  (click)="navigateToGrammarManagement()"
                  class="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Manage Grammar
                </button>
                <button
                  (click)="openCSVImport('grammar')"
                  class="w-full px-4 py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition-colors"
                >
                  Import CSV
                </button>
              </div>
            </div>
          </div>

          <!-- Category Management -->
          <div
            class="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow"
          >
            <div class="p-6">
              <div class="flex items-center mb-4">
                <div
                  class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4"
                >
                  <span class="text-2xl">🏷️</span>
                </div>
                <h3 class="text-xl font-semibold text-gray-900">
                  Category Management
                </h3>
              </div>
              <p class="text-gray-600 mb-6">
                Create and organize content categories for better learning
                structure.
              </p>
              <div class="space-y-3">
                <button
                  (click)="navigateToCategoryManagement()"
                  class="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  Manage Categories
                </button>
              </div>
            </div>
          </div>

          <!-- User Management -->
          <div
            class="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow"
          >
            <div class="p-6">
              <div class="flex items-center mb-4">
                <div
                  class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4"
                >
                  <span class="text-2xl">👥</span>
                </div>
                <h3 class="text-xl font-semibold text-gray-900">
                  User Management
                </h3>
              </div>
              <p class="text-gray-600 mb-6">
                View user statistics, manage premium subscriptions, and user
                roles.
              </p>
              <div class="space-y-3">
                <button
                  class="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  Manage Users
                </button>
              </div>
            </div>
          </div>

          <!-- Content Analytics -->
          <div
            class="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow"
          >
            <div class="p-6">
              <div class="flex items-center mb-4">
                <div
                  class="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mr-4"
                >
                  <span class="text-2xl">📊</span>
                </div>
                <h3 class="text-xl font-semibold text-gray-900">Analytics</h3>
              </div>
              <p class="text-gray-600 mb-6">
                View learning analytics, popular content, and user engagement
                metrics.
              </p>
              <div class="space-y-3">
                <button
                  class="w-full px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                >
                  View Analytics
                </button>
              </div>
            </div>
          </div>

          <!-- System Settings -->
          <div
            class="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow"
          >
            <div class="p-6">
              <div class="flex items-center mb-4">
                <div
                  class="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mr-4"
                >
                  <span class="text-2xl">⚙️</span>
                </div>
                <h3 class="text-xl font-semibold text-gray-900">
                  System Settings
                </h3>
              </div>
              <p class="text-gray-600 mb-6">
                Configure system settings, API keys, and application
                preferences.
              </p>
              <div class="space-y-3">
                <button
                  class="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  System Settings
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="mt-8 bg-white shadow rounded-lg">
          <div class="px-6 py-4 border-b border-gray-200">
            <h3 class="text-lg font-semibold text-gray-900">Recent Activity</h3>
          </div>
          <div class="px-6 py-4">
            <div class="space-y-4">
              <div class="flex items-center space-x-4">
                <div class="w-2 h-2 bg-green-500 rounded-full"></div>
                <span class="text-sm text-gray-600"
                  >새로운 어휘 25개가 추가되었습니다</span
                >
                <span class="text-xs text-gray-400">2 hours ago</span>
              </div>
              <div class="flex items-center space-x-4">
                <div class="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span class="text-sm text-gray-600"
                  >Grammar rule "Verb Conjugation" updated</span
                >
                <span class="text-xs text-gray-400">4 hours ago</span>
              </div>
              <div class="flex items-center space-x-4">
                <div class="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span class="text-sm text-gray-600"
                  >New category "Food & Dining" created</span
                >
                <span class="text-xs text-gray-400">1 day ago</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
})
export class AdminDashboardComponent {
  constructor(private router: Router) {}

  goToDashboard() {
    this.router.navigate(['/dashboard']);
  }

  navigateToVocabularyManagement() {
    this.router.navigate(['/admin/vocabulary']);
  }

  navigateToGrammarManagement() {
    this.router.navigate(['/admin/grammar']);
  }

  navigateToCategoryManagement() {
    this.router.navigate(['/admin/categories']);
  }

  openCSVImport(type: 'vocabulary' | 'grammar') {
    this.router.navigate(['/admin/csv-import'], { queryParams: { type } });
  }
}
