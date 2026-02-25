import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { User, UserProfileUpdate, UserPreferencesUpdate, UserBillingUpdate, UserPasswordChange } from '../../models/user.model';

@Component({
  selector: 'app-profile-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Header -->
        <div class="mb-8">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">Profile Settings</h1>
          <p class="text-gray-600">Manage your account settings and learning preferences</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <!-- Sidebar Navigation -->
          <div class="lg:col-span-1">
            <nav class="bg-white rounded-xl shadow-sm p-6">
              <ul class="space-y-2">
                <li>
                  <button 
                    (click)="activeSection.set('profile')"
                    [class]="getSectionButtonClass('profile')"
                  >
                    <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                    Profile Information
                  </button>
                </li>
                <li>
                  <button 
                    (click)="activeSection.set('security')"
                    [class]="getSectionButtonClass('security')"
                  >
                    <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                    </svg>
                    Security
                  </button>
                </li>
                <li>
                  <button 
                    (click)="activeSection.set('preferences')"
                    [class]="getSectionButtonClass('preferences')"
                  >
                    <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                    Preferences
                  </button>
                </li>
                <li>
                  <button 
                    (click)="activeSection.set('subscription')"
                    [class]="getSectionButtonClass('subscription')"
                  >
                    <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
                    </svg>
                    Subscription & Billing
                  </button>
                </li>
                <li>
                  <button 
                    (click)="activeSection.set('data')"
                    [class]="getSectionButtonClass('data')"
                  >
                    <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    Data & Privacy
                  </button>
                </li>
              </ul>
            </nav>
          </div>

          <!-- Main Content -->
          <div class="lg:col-span-3">
            <div class="bg-white rounded-xl shadow-sm p-8">
              
              <!-- Profile Information Section -->
              @if (activeSection() === 'profile') {
                <div>
                  <h2 class="text-2xl font-semibold text-gray-900 mb-6">Profile Information</h2>
                  
                  <!-- Profile Picture -->
                  <div class="mb-8">
                    <div class="flex items-center space-x-6">
                      <div class="w-24 h-24 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                        {{ getInitials() }}
                      </div>
                      <div>
                        <h3 class="text-lg font-medium text-gray-900">Profile Picture</h3>
                        <p class="text-gray-600 text-sm mb-3">Upload a profile picture to personalize your account</p>
                        <button class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors duration-200">
                          Upload Photo
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- Profile Form -->
                  <form [formGroup]="profileForm" (ngSubmit)="updateProfile()">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Display Name</label>
                        <input 
                          type="text" 
                          formControlName="display_name"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder="Enter your display name"
                        />
                      </div>

                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <input 
                          type="email" 
                          [value]="user()?.email || ''"
                          disabled
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                        />
                        <p class="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                      </div>

                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                        <input 
                          type="tel" 
                          formControlName="phone_number"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder="Enter your phone number"
                        />
                      </div>

                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Birth Date</label>
                        <input 
                          type="date" 
                          formControlName="birth_date"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>

                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Country</label>
                        <select 
                          formControlName="country"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        >
                          <option value="">Select Country</option>
                          <option value="US">United States</option>
                          <option value="KR">South Korea</option>
                          <option value="JP">Japan</option>
                          <option value="UK">United Kingdom</option>
                          <option value="CA">Canada</option>
                          <option value="AU">Australia</option>
                          <option value="DE">Germany</option>
                          <option value="FR">France</option>
                        </select>
                      </div>

                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">City</label>
                        <input 
                          type="text" 
                          formControlName="city"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder="Enter your city"
                        />
                      </div>
                    </div>

                    <div class="mt-6">
                      <label class="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                      <textarea 
                        formControlName="bio"
                        rows="4"
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Tell us about yourself and your Korean learning journey..."
                      ></textarea>
                    </div>

                    <div class="mt-8 flex justify-end space-x-4">
                      <button 
                        type="button"
                        class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        [disabled]="isLoading() || !profileForm.valid"
                        class="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-300 transition-colors duration-200"
                      >
                        @if (isLoading()) {
                          <svg class="animate-spin h-4 w-4 mr-2 inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                        }
                        Save Changes
                      </button>
                    </div>
                  </form>
                </div>
              }

              <!-- Security Section -->
              @if (activeSection() === 'security') {
                <div>
                  <h2 class="text-2xl font-semibold text-gray-900 mb-6">Security Settings</h2>
                  
                  <!-- Change Password -->
                  <div class="mb-8">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Change Password</h3>
                    <form [formGroup]="passwordForm" (ngSubmit)="changePassword()">
                      <div class="space-y-4 max-w-md">
                        <div>
                          <label class="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                          <input 
                            type="password" 
                            formControlName="current_password"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          />
                        </div>

                        <div>
                          <label class="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                          <input 
                            type="password" 
                            formControlName="new_password"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          />
                        </div>

                        <div>
                          <label class="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                          <input 
                            type="password" 
                            formControlName="confirm_password"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          />
                        </div>

                        <button 
                          type="submit"
                          [disabled]="isLoading() || !passwordForm.valid"
                          class="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 disabled:bg-gray-300 transition-colors duration-200"
                        >
                          Change Password
                        </button>
                      </div>
                    </form>
                  </div>

                  <!-- Account Info -->
                  <div class="border-t pt-8">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Account Information</h3>
                    <div class="bg-gray-50 rounded-lg p-4">
                      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p class="text-sm text-gray-600">Account Created</p>
                          <p class="font-medium">{{ formatDate(user()?.created_at) }}</p>
                        </div>
                        <div>
                          <p class="text-sm text-gray-600">Account Type</p>
                          <p class="font-medium">{{ user()?.is_premium ? 'Premium' : 'Free' }}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              }

              <!-- Learning Preferences Section -->
              @if (activeSection() === 'preferences') {
                <div>
                  <h2 class="text-2xl font-semibold text-gray-900 mb-6">Learning Preferences</h2>
                  
                  <form [formGroup]="preferencesForm" (ngSubmit)="updatePreferences()">
                    <div class="space-y-8">
                      
                      <!-- Learning Level -->
                      <div>
                        <h3 class="text-lg font-medium text-gray-900 mb-4">Learning Level</h3>
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <label class="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:border-primary-500 transition-colors duration-200">
                            <input 
                              type="radio" 
                              name="learning_level" 
                              value="beginner"
                              formControlName="learning_level"
                              class="text-primary-600 focus:ring-primary-500"
                            />
                            <div class="ml-3">
                              <div class="text-sm font-medium">Beginner</div>
                              <div class="text-xs text-gray-500">Just starting out</div>
                            </div>
                          </label>

                          <label class="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:border-primary-500 transition-colors duration-200">
                            <input 
                              type="radio" 
                              name="learning_level" 
                              value="intermediate"
                              formControlName="learning_level"
                              class="text-primary-600 focus:ring-primary-500"
                            />
                            <div class="ml-3">
                              <div class="text-sm font-medium">Intermediate</div>
                              <div class="text-xs text-gray-500">Some experience</div>
                            </div>
                          </label>

                          <label class="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:border-primary-500 transition-colors duration-200">
                            <input 
                              type="radio" 
                              name="learning_level" 
                              value="advanced"
                              formControlName="learning_level"
                              class="text-primary-600 focus:ring-primary-500"
                            />
                            <div class="ml-3">
                              <div class="text-sm font-medium">Advanced</div>
                              <div class="text-xs text-gray-500">Experienced learner</div>
                            </div>
                          </label>
                        </div>
                      </div>

                      <!-- Daily Goal -->
                      <div>
                        <h3 class="text-lg font-medium text-gray-900 mb-4">Daily Study Goal</h3>
                        <div class="max-w-md">
                          <label class="block text-sm font-medium text-gray-700 mb-2">Minutes per day</label>
                          <select 
                            formControlName="daily_goal_minutes"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          >
                            <option value="15">15 minutes</option>
                            <option value="30">30 minutes</option>
                            <option value="45">45 minutes</option>
                            <option value="60">1 hour</option>
                            <option value="90">1.5 hours</option>
                            <option value="120">2 hours</option>
                          </select>
                        </div>
                      </div>

                      <!-- Preferred Study Time -->
                      <div>
                        <h3 class="text-lg font-medium text-gray-900 mb-4">Preferred Study Time</h3>
                        <div class="max-w-md">
                          <select 
                            formControlName="preferred_study_time"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          >
                            <option value="">No preference</option>
                            <option value="morning">Morning (6 AM - 12 PM)</option>
                            <option value="afternoon">Afternoon (12 PM - 6 PM)</option>
                            <option value="evening">Evening (6 PM - 12 AM)</option>
                          </select>
                        </div>
                      </div>

                      <!-- Notifications -->
                      <div>
                        <h3 class="text-lg font-medium text-gray-900 mb-4">Notifications</h3>
                        <div class="space-y-4">
                          <label class="flex items-center">
                            <input 
                              type="checkbox" 
                              formControlName="notification_enabled"
                              class="text-primary-600 focus:ring-primary-500 rounded"
                            />
                            <span class="ml-3 text-sm text-gray-700">Enable push notifications</span>
                          </label>

                          <label class="flex items-center">
                            <input 
                              type="checkbox" 
                              formControlName="email_notifications"
                              class="text-primary-600 focus:ring-primary-500 rounded"
                            />
                            <span class="ml-3 text-sm text-gray-700">Receive email notifications</span>
                          </label>
                        </div>
                      </div>

                      <div class="flex justify-end space-x-4">
                        <button 
                          type="button"
                          class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit"
                          [disabled]="isLoading() || !preferencesForm.valid"
                          class="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-300 transition-colors duration-200"
                        >
                          Save Preferences
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              }

              <!-- Subscription Section -->
              @if (activeSection() === 'subscription') {
                <div>
                  <h2 class="text-2xl font-semibold text-gray-900 mb-6">Subscription & Billing</h2>
                  
                  <!-- Current Plan -->
                  <div class="mb-8">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Current Plan</h3>
                    <div class="bg-gradient-to-r from-primary-50 to-purple-50 border border-primary-200 rounded-lg p-6">
                      <div class="flex items-center justify-between">
                        <div>
                          <div class="flex items-center">
                            <h4 class="text-xl font-semibold text-gray-900">{{ user()?.is_premium ? 'Premium Plan' : 'Free Plan' }}</h4>
                            @if (user()?.is_premium) {
                              <span class="ml-3 px-3 py-1 bg-primary-600 text-white text-sm rounded-full">Active</span>
                            }
                          </div>
                          <p class="text-gray-600 mt-1">
                            @if (user()?.is_premium) {
                              Unlimited access to all features
                            } @else {
                              Limited access with ads
                            }
                          </p>
                          @if (user()?.subscription_expires_at) {
                            <p class="text-sm text-gray-500 mt-1">
                              Expires: {{ formatDate(user()?.subscription_expires_at) }}
                            </p>
                          }
                        </div>
                        @if (!user()?.is_premium) {
                          <button class="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors duration-200">
                            Upgrade to Premium
                          </button>
                        }
                      </div>
                    </div>
                  </div>

                  <!-- Billing Address -->
                  <div class="mb-8">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Billing Address</h3>
                    <form [formGroup]="billingForm" (ngSubmit)="updateBilling()">
                      <div class="max-w-2xl">
                        <div>
                          <label class="block text-sm font-medium text-gray-700 mb-2">Billing Address</label>
                          <textarea 
                            formControlName="billing_address"
                            rows="4"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                            placeholder="Enter your billing address..."
                          ></textarea>
                        </div>

                        <div class="mt-6 flex justify-end space-x-4">
                          <button 
                            type="button"
                            class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                          >
                            Cancel
                          </button>
                          <button 
                            type="submit"
                            [disabled]="isLoading()"
                            class="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-300 transition-colors duration-200"
                          >
                            Update Billing
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>

                  <!-- Study Statistics -->
                  <div class="border-t pt-8">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Study Statistics</h3>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div class="bg-gray-50 rounded-lg p-4 text-center">
                        <div class="text-2xl font-bold text-primary-600">{{ user()?.current_streak || 0 }}</div>
                        <div class="text-sm text-gray-600">Current Streak</div>
                      </div>
                      <div class="bg-gray-50 rounded-lg p-4 text-center">
                        <div class="text-2xl font-bold text-primary-600">{{ user()?.longest_streak || 0 }}</div>
                        <div class="text-sm text-gray-600">Longest Streak</div>
                      </div>
                      <div class="bg-gray-50 rounded-lg p-4 text-center">
                        <div class="text-2xl font-bold text-primary-600">{{ formatTime(user()?.total_study_time || 0) }}</div>
                        <div class="text-sm text-gray-600">Total Study Time</div>
                      </div>
                    </div>
                  </div>
                </div>
              }

              <!-- Data & Privacy Section -->
              @if (activeSection() === 'data') {
                <div>
                  <h2 class="text-2xl font-semibold text-gray-900 mb-6">Data & Privacy</h2>
                  
                  <!-- Export Data -->
                  <div class="mb-8">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Export Your Data</h3>
                    <div class="bg-blue-50 border border-blue-200 rounded-lg p-6">
                      <div class="flex items-start">
                        <svg class="w-6 h-6 text-blue-600 mt-1 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                        <div class="flex-1">
                          <h4 class="font-medium text-gray-900 mb-2">Download Your Data</h4>
                          <p class="text-gray-600 mb-4">Export all your learning progress, chat history, and profile information in JSON format.</p>
                          <button 
                            (click)="exportData()"
                            [disabled]="isLoading()"
                            class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 transition-colors duration-200"
                          >
                            @if (isLoading()) {
                              <svg class="animate-spin h-4 w-4 mr-2 inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                            }
                            Export Data
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Delete Account -->
                  <div class="border-t pt-8">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Delete Account</h3>
                    <div class="bg-red-50 border border-red-200 rounded-lg p-6">
                      <div class="flex items-start">
                        <svg class="w-6 h-6 text-red-600 mt-1 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        <div class="flex-1">
                          <h4 class="font-medium text-red-900 mb-2">Permanently Delete Account</h4>
                          <p class="text-red-700 mb-4">
                            This action cannot be undone. This will permanently delete your account, learning progress, and remove all associated data.
                          </p>
                          <button 
                            (click)="showDeleteConfirmation = !showDeleteConfirmation"
                            class="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors duration-200"
                          >
                            Delete Account
                          </button>
                        </div>
                      </div>

                      @if (showDeleteConfirmation) {
                        <div class="mt-6 border-t border-red-200 pt-6">
                          <h5 class="font-medium text-red-900 mb-3">Confirm Account Deletion</h5>
                          <p class="text-red-700 text-sm mb-4">Enter your password to confirm account deletion:</p>
                          <form (ngSubmit)="deleteAccount()" class="max-w-md">
                            <input 
                              type="password" 
                              [(ngModel)]="deletePassword"
                              name="deletePassword"
                              placeholder="Enter your password"
                              class="w-full px-4 py-2 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 mb-4"
                              required
                            />
                            <div class="flex space-x-3">
                              <button 
                                type="button"
                                (click)="showDeleteConfirmation = false; deletePassword = ''"
                                class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                              >
                                Cancel
                              </button>
                              <button 
                                type="submit"
                                [disabled]="!deletePassword || isLoading()"
                                class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-300 transition-colors duration-200"
                              >
                                Confirm Delete
                              </button>
                            </div>
                          </form>
                        </div>
                      }
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Success/Error Messages -->
        @if (successMessage()) {
          <div class="fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">
            {{ successMessage() }}
          </div>
        }

        @if (errorMessage()) {
          <div class="fixed bottom-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg">
            {{ errorMessage() }}
          </div>
        }
      </div>
    </div>
  `
})
export class ProfileSettingsComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  // Signals
  activeSection = signal<string>('profile');
  isLoading = signal(false);
  successMessage = signal('');
  errorMessage = signal('');
  showDeleteConfirmation = false;
  deletePassword = '';

  // Computed
  user = computed(() => this.authService.user());

  // Forms
  profileForm: FormGroup;
  passwordForm: FormGroup;
  preferencesForm: FormGroup;
  billingForm: FormGroup;

  constructor() {
    this.profileForm = this.fb.group({
      display_name: [''],
      bio: [''],
      phone_number: [''],
      birth_date: [''],
      country: [''],
      city: ['']
    });

    this.passwordForm = this.fb.group({
      current_password: ['', Validators.required],
      new_password: ['', [Validators.required, Validators.minLength(6)]],
      confirm_password: ['', Validators.required]
    });

    this.preferencesForm = this.fb.group({
      learning_level: ['beginner'],
      daily_goal_minutes: [30],
      preferred_study_time: [''],
      notification_enabled: [true],
      email_notifications: [true]
    });

    this.billingForm = this.fb.group({
      billing_address: ['']
    });
  }

  ngOnInit(): void {
    this.loadUserData();
  }

  private loadUserData(): void {
    const currentUser = this.user();
    if (currentUser) {
      this.profileForm.patchValue({
        display_name: currentUser.display_name || '',
        bio: currentUser.bio || '',
        phone_number: currentUser.phone_number || '',
        birth_date: currentUser.birth_date || '',
        country: currentUser.country || '',
        city: currentUser.city || ''
      });

      this.preferencesForm.patchValue({
        learning_level: currentUser.learning_level || 'beginner',
        daily_goal_minutes: currentUser.daily_goal_minutes || 30,
        preferred_study_time: currentUser.preferred_study_time || '',
        notification_enabled: currentUser.notification_enabled ?? true,
        email_notifications: currentUser.email_notifications ?? true
      });

      this.billingForm.patchValue({
        billing_address: currentUser.billing_address || ''
      });
    }
  }

  getSectionButtonClass(section: string): string {
    const baseClass = 'w-full flex items-center px-4 py-3 text-left text-sm font-medium rounded-lg transition-all duration-200';
    const activeClass = 'bg-primary-100 text-primary-700 border-primary-200';
    const inactiveClass = 'text-gray-600 hover:bg-gray-50 hover:text-gray-900';
    
    return `${baseClass} ${this.activeSection() === section ? activeClass : inactiveClass}`;
  }

  getInitials(): string {
    const user = this.user();
    if (user?.display_name) {
      return user.display_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return user?.email ? user.email[0].toUpperCase() : 'U';
  }

  updateProfile(): void {
    if (this.profileForm.valid) {
      this.isLoading.set(true);
      const profileData: UserProfileUpdate = this.profileForm.value;

      this.apiService.updateUserProfile(profileData).subscribe({
        next: (updatedUser) => {
          this.authService.updateUserData(updatedUser);
          this.showSuccessMessage('Profile updated successfully');
          this.isLoading.set(false);
        },
        error: (error) => {
          this.showErrorMessage('Failed to update profile');
          this.isLoading.set(false);
        }
      });
    }
  }

  changePassword(): void {
    if (this.passwordForm.valid) {
      const formValue = this.passwordForm.value;
      if (formValue.new_password !== formValue.confirm_password) {
        this.showErrorMessage('New passwords do not match');
        return;
      }

      this.isLoading.set(true);
      const passwordData: UserPasswordChange = formValue;

      this.apiService.changeUserPassword(passwordData).subscribe({
        next: () => {
          this.showSuccessMessage('Password changed successfully');
          this.passwordForm.reset();
          this.isLoading.set(false);
        },
        error: (error) => {
          this.showErrorMessage(error.message || 'Failed to change password');
          this.isLoading.set(false);
        }
      });
    }
  }

  updatePreferences(): void {
    if (this.preferencesForm.valid) {
      this.isLoading.set(true);
      const preferencesData: UserPreferencesUpdate = this.preferencesForm.value;

      this.apiService.updateUserPreferences(preferencesData).subscribe({
        next: (updatedUser) => {
          this.authService.updateUserData(updatedUser);
          this.showSuccessMessage('Preferences updated successfully');
          this.isLoading.set(false);
        },
        error: (error) => {
          this.showErrorMessage('Failed to update preferences');
          this.isLoading.set(false);
        }
      });
    }
  }

  updateBilling(): void {
    if (this.billingForm.valid) {
      this.isLoading.set(true);
      const billingData: UserBillingUpdate = this.billingForm.value;

      this.apiService.updateUserBilling(billingData).subscribe({
        next: (updatedUser) => {
          this.authService.updateUserData(updatedUser);
          this.showSuccessMessage('Billing information updated successfully');
          this.isLoading.set(false);
        },
        error: (error) => {
          this.showErrorMessage('Failed to update billing information');
          this.isLoading.set(false);
        }
      });
    }
  }

  exportData(): void {
    this.isLoading.set(true);
    this.apiService.exportUserData().subscribe({
      next: (data) => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `korean-learning-data-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.showSuccessMessage('Data exported successfully');
        this.isLoading.set(false);
      },
      error: (error) => {
        this.showErrorMessage('Failed to export data');
        this.isLoading.set(false);
      }
    });
  }

  deleteAccount(): void {
    if (!this.deletePassword) return;

    this.isLoading.set(true);
    this.apiService.deleteUserAccount(this.deletePassword).subscribe({
      next: () => {
        this.showSuccessMessage('Account deleted successfully');
        this.authService.logout();
        this.router.navigate(['/']);
      },
      error: (error) => {
        this.showErrorMessage(error.message || 'Failed to delete account');
        this.isLoading.set(false);
      }
    });
  }

  formatDate(dateString?: string): string {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  }

  private showSuccessMessage(message: string): void {
    this.successMessage.set(message);
    setTimeout(() => this.successMessage.set(''), 3000);
  }

  private showErrorMessage(message: string): void {
    this.errorMessage.set(message);
    setTimeout(() => this.errorMessage.set(''), 3000);
  }
}