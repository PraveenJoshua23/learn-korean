import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DailyChallengeComponent } from '../daily-challenge/daily-challenge.component';

@Component({
  selector: 'app-challenge-page',
  standalone: true,
  imports: [CommonModule, RouterLink, DailyChallengeComponent],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Header -->
        <div class="mb-8">
          <div class="flex items-center space-x-4 mb-4">
            <a 
              routerLink="/dashboard"
              class="text-gray-600 hover:text-gray-900 transition-colors duration-200 flex items-center"
            >
              <svg class="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
              </svg>
              Back to Dashboard
            </a>
          </div>
          <h1 class="text-3xl font-bold text-gray-900 mb-2">Daily Challenge</h1>
          <p class="text-gray-600">Complete today's mixed practice to maintain your streak</p>
        </div>

        <!-- Challenge Content -->
        <div class="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-2xl shadow-sm border border-yellow-200">
          <app-daily-challenge></app-daily-challenge>
        </div>
      </div>
    </div>
  `
})
export class ChallengePageComponent {
}