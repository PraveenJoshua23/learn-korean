import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { MilestoneService } from '../../../services/milestone.service';
import { MilestoneResponse } from '../../../models/milestone.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <!-- Logo -->
          <div class="flex items-center">
            <a routerLink="/dashboard" class="flex items-center space-x-2">
              <div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span class="text-white font-bold text-lg">한</span>
              </div>
              <span class="text-xl font-bold text-gray-900 hidden sm:block">Korean Learning</span>
            </a>
          </div>

          <!-- Desktop Navigation -->
          <nav class="hidden md:flex items-center space-x-8">
            @if (authService.isAuthenticated()) {
              <a 
                routerLink="/dashboard" 
                routerLinkActive="text-primary-600 border-primary-600"
                class="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium border-b-2 border-transparent hover:border-primary-600 transition-all duration-200"
              >
                Dashboard
              </a>
              <a 
                routerLink="/vocabulary" 
                routerLinkActive="text-primary-600 border-primary-600"
                class="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium border-b-2 border-transparent hover:border-primary-600 transition-all duration-200"
              >
                Vocabulary
              </a>
              <a 
                routerLink="/grammar" 
                routerLinkActive="text-primary-600 border-primary-600"
                class="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium border-b-2 border-transparent hover:border-primary-600 transition-all duration-200"
              >
                Grammar
              </a>
              <a 
                routerLink="/chat" 
                routerLinkActive="text-primary-600 border-primary-600"
                class="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium border-b-2 border-transparent hover:border-primary-600 transition-all duration-200"
              >
                Chat
              </a>
            }
          </nav>

          <!-- User Menu -->
          <div class="flex items-center space-x-4">
            @if (authService.isAuthenticated()) {
              <!-- Streak Display with Milestones -->
              <div class="relative">
                <button
                  (click)="toggleMilestonePopup()"
                  class="hidden sm:flex items-center space-x-2 bg-gray-50 hover:bg-gray-100 rounded-lg px-3 py-2 transition-colors duration-200 cursor-pointer"
                >
                  <span class="text-lg">{{ streakEmoji() }}</span>
                  <span class="text-sm font-medium text-gray-700">{{ authService.currentStreak() }}</span>
                  @if (milestoneData()) {
                    @for (milestone of milestoneData()!.achieved_milestones; track milestone.days) {
                      <span class="text-xs">{{ milestone.emoji }}</span>
                    }
                  }
                </button>

                <!-- Milestone Popup -->
                @if (showMilestonePopup()) {
                  <div class="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 py-4 z-50">
                    <div class="px-4 pb-3 border-b border-gray-100">
                      <h3 class="text-lg font-semibold text-gray-900">Your Streak Journey</h3>
                      <p class="text-sm text-gray-600">Current streak: {{ authService.currentStreak() }} days</p>
                      @if (authService.longestStreak() > authService.currentStreak()) {
                        <p class="text-xs text-gray-500">Best streak: {{ authService.longestStreak() }} days</p>
                      }
                    </div>

                    @if (milestoneData()) {
                      <!-- Achieved Milestones -->
                      @if (milestoneData()!.achieved_milestones.length > 0) {
                        <div class="px-4 py-3">
                          <h4 class="text-sm font-medium text-gray-900 mb-2">Achievements 🏆</h4>
                          <div class="space-y-2">
                            @for (milestone of milestoneData()!.achieved_milestones; track milestone.days) {
                              <div class="flex items-center space-x-3 p-2 bg-green-50 rounded-lg">
                                <span class="text-xl">{{ milestone.emoji }}</span>
                                <div>
                                  <p class="text-sm font-medium text-green-800">{{ milestone.name }}</p>
                                  <p class="text-xs text-green-600">{{ milestone.description }}</p>
                                </div>
                              </div>
                            }
                          </div>
                        </div>
                      }

                      <!-- Next Milestone -->
                      @if (milestoneData()!.next_milestone) {
                        <div class="px-4 py-3 border-t border-gray-100">
                          <h4 class="text-sm font-medium text-gray-900 mb-2">Next Goal 🎯</h4>
                          <div class="flex items-center space-x-3 p-2 bg-blue-50 rounded-lg">
                            <span class="text-xl opacity-50">{{ milestoneData()!.next_milestone!.emoji }}</span>
                            <div>
                              <p class="text-sm font-medium text-blue-800">{{ milestoneData()!.next_milestone!.name }}</p>
                              <p class="text-xs text-blue-600">{{ milestoneData()!.next_milestone!.days_remaining }} more days to go!</p>
                            </div>
                          </div>
                        </div>
                      }
                    }
                  </div>
                }
              </div>

              <!-- Premium Badge or Upgrade Button -->
              @if (authService.isPremium()) {
                <div class="hidden sm:flex items-center space-x-1 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white rounded-full px-3 py-1">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                  </svg>
                  <span class="text-xs font-medium">Premium</span>
                </div>
              } @else {
                <a 
                  routerLink="/payment" 
                  class="hidden sm:flex items-center space-x-1 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 active:scale-95"
                >
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                  </svg>
                  <span>Upgrade</span>
                </a>
              }

              <!-- User Menu Dropdown -->
              <div class="relative">
                <button
                  (click)="toggleUserMenu()"
                  class="flex items-center space-x-2 text-gray-700 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded-lg p-2"
                >
                  <div class="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <span class="text-primary-600 font-medium text-sm">
                      {{ getUserInitials() }}
                    </span>
                  </div>
                  <svg class="w-4 h-4 transition-transform duration-200" [class.rotate-180]="showUserMenu()" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </button>

                <!-- Dropdown Menu -->
                @if (showUserMenu()) {
                  <div class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <div class="px-4 py-2 border-b border-gray-100">
                      <p class="text-sm font-medium text-gray-900 truncate">{{ authService.user()?.email }}</p>
                      @if (authService.isPremium()) {
                        <p class="text-xs text-yellow-600">Premium Member</p>
                      }
                      @if (authService.isAdmin()) {
                        <p class="text-xs text-purple-600">Administrator</p>
                      }
                    </div>
                    
                    @if (authService.isAdmin()) {
                      <a 
                        routerLink="/admin" 
                        (click)="closeUserMenu()"
                        class="block px-4 py-2 text-sm text-purple-600 hover:bg-purple-50 transition-colors duration-200"
                      >
                        Admin Panel
                      </a>
                    }
                    
                    <a 
                      routerLink="/profile" 
                      (click)="closeUserMenu()"
                      class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                    >
                      Profile Settings
                    </a>
                    
                    @if (!authService.isPremium()) {
                      <a 
                        routerLink="/payment" 
                        (click)="closeUserMenu()"
                        class="block px-4 py-2 text-sm text-primary-600 hover:bg-primary-50 transition-colors duration-200"
                      >
                        Upgrade to Premium
                      </a>
                    }
                    
                    <button
                      (click)="logout()"
                      class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                    >
                      Sign Out
                    </button>
                  </div>
                }
              </div>

              <!-- Mobile Menu Button -->
              <button
                (click)="toggleMobileMenu()"
                class="md:hidden text-gray-700 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded-lg p-2"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  @if (!showMobileMenu()) {
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                  } @else {
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                  }
                </svg>
              </button>
            } @else {
              <!-- Guest Navigation -->
              <div class="flex items-center space-x-4">
                <a 
                  routerLink="/login" 
                  class="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors duration-200"
                >
                  Sign In
                </a>
                <a 
                  routerLink="/register" 
                  class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 active:scale-95"
                >
                  Sign Up
                </a>
              </div>
            }
          </div>
        </div>

        <!-- Mobile Navigation Menu -->
        @if (showMobileMenu() && authService.isAuthenticated()) {
          <div class="md:hidden border-t border-gray-200 pt-4 pb-4">
            <nav class="space-y-2">
              <a 
                routerLink="/dashboard" 
                routerLinkActive="bg-primary-50 text-primary-600 border-l-4 border-primary-600"
                (click)="closeMobileMenu()"
                class="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-colors duration-200"
              >
                Dashboard
              </a>
              <a 
                routerLink="/vocabulary" 
                routerLinkActive="bg-primary-50 text-primary-600 border-l-4 border-primary-600"
                (click)="closeMobileMenu()"
                class="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-colors duration-200"
              >
                Vocabulary
              </a>
              <a 
                routerLink="/grammar" 
                routerLinkActive="bg-primary-50 text-primary-600 border-l-4 border-primary-600"
                (click)="closeMobileMenu()"
                class="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-colors duration-200"
              >
                Grammar
              </a>
              <a 
                routerLink="/chat" 
                routerLinkActive="bg-primary-50 text-primary-600 border-l-4 border-primary-600"
                (click)="closeMobileMenu()"
                class="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-colors duration-200"
              >
                Chat
              </a>
              
              @if (!authService.isPremium()) {
                <a 
                  routerLink="/payment" 
                  (click)="closeMobileMenu()"
                  class="block px-4 py-2 text-base font-medium text-primary-600 hover:bg-primary-50 transition-colors duration-200"
                >
                  Upgrade to Premium
                </a>
              }
            </nav>
          </div>
        }
      </div>
    </header>
  `
})
export class HeaderComponent {
  authService = inject(AuthService);
  private milestoneService = inject(MilestoneService);

  // Signals
  showUserMenu = signal(false);
  showMobileMenu = signal(false);
  showMilestonePopup = signal(false);
  milestoneData = signal<MilestoneResponse | null>(null);

  constructor() {
    // Load milestone data when user is authenticated
    if (this.authService.isAuthenticated()) {
      this.loadMilestones();
    }
  }

  // Computed
  streakEmoji = computed(() => {
    const streak = this.authService.currentStreak();
    if (streak >= 30) return '🏆';
    if (streak >= 14) return '🔥';
    if (streak >= 7) return '⭐';
    if (streak >= 3) return '✨';
    return '📚';
  });

  loadMilestones(): void {
    this.milestoneService.getMilestones().subscribe({
      next: (data) => {
        this.milestoneData.set(data);
      },
      error: (error) => {
        console.error('Failed to load milestones:', error);
      }
    });
  }

  toggleMilestonePopup(): void {
    this.showMilestonePopup.set(!this.showMilestonePopup());
    this.showUserMenu.set(false);
    this.showMobileMenu.set(false);
    
    // Reload milestones when opening popup
    if (this.showMilestonePopup()) {
      this.loadMilestones();
    }
  }

  closeMilestonePopup(): void {
    this.showMilestonePopup.set(false);
  }

  toggleUserMenu(): void {
    this.showUserMenu.set(!this.showUserMenu());
    this.showMobileMenu.set(false);
    this.showMilestonePopup.set(false);
  }

  closeUserMenu(): void {
    this.showUserMenu.set(false);
  }

  toggleMobileMenu(): void {
    this.showMobileMenu.set(!this.showMobileMenu());
    this.showUserMenu.set(false);
    this.showMilestonePopup.set(false);
  }

  closeMobileMenu(): void {
    this.showMobileMenu.set(false);
  }

  getUserInitials(): string {
    const email = this.authService.user()?.email || '';
    return email.substring(0, 2).toUpperCase();
  }

  logout(): void {
    this.closeUserMenu();
    this.closeMobileMenu();
    this.authService.logout();
  }
}