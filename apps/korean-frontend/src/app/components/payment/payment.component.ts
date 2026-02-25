import { Component, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { PaymentRequest } from '../../models/payment.model';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Header -->
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">Upgrade to Premium</h1>
          <p class="text-gray-600">Unlock unlimited features and accelerate your Korean learning</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Premium Features -->
          <div class="bg-white rounded-xl shadow-lg p-8">
            <div class="text-center mb-6">
              <div class="w-16 h-16 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span class="text-2xl">⭐</span>
              </div>
              <h2 class="text-2xl font-bold text-gray-900 mb-2">Premium Features</h2>
              <p class="text-gray-600">Everything you need to master Korean</p>
            </div>

            <div class="space-y-4">
              <div class="flex items-center space-x-3">
                <div class="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                  </svg>
                </div>
                <span class="text-gray-700">Unlimited chat conversations with AI tutor</span>
              </div>

              <div class="flex items-center space-x-3">
                <div class="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                  </svg>
                </div>
                <span class="text-gray-700">Access to all vocabulary and grammar content</span>
              </div>

              <div class="flex items-center space-x-3">
                <div class="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                  </svg>
                </div>
                <span class="text-gray-700">No advertisements</span>
              </div>

              <div class="flex items-center space-x-3">
                <div class="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                  </svg>
                </div>
                <span class="text-gray-700">Advanced progress tracking</span>
              </div>

              <div class="flex items-center space-x-3">
                <div class="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                  </svg>
                </div>
                <span class="text-gray-700">Priority customer support</span>
              </div>

              <div class="flex items-center space-x-3">
                <div class="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                  </svg>
                </div>
                <span class="text-gray-700">Offline content download</span>
              </div>
            </div>

            <div class="mt-8 text-center">
              <div class="text-4xl font-bold text-gray-900 mb-2">₹499</div>
              <p class="text-gray-600">One-time payment • Lifetime access</p>
            </div>
          </div>

          <!-- Payment Form -->
          <div class="bg-white rounded-xl shadow-lg p-8">
            <h2 class="text-2xl font-bold text-gray-900 mb-6">Complete Your Payment</h2>

            <!-- Payment Status Messages -->
            @if (successMessage()) {
              <div class="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <div class="flex">
                  <div class="flex-shrink-0">
                    <svg class="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                    </svg>
                  </div>
                  <div class="ml-3">
                    <p class="text-sm text-green-800">{{ successMessage() }}</p>
                  </div>
                </div>
              </div>
            }

            @if (errorMessage()) {
              <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div class="flex">
                  <div class="flex-shrink-0">
                    <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
                    </svg>
                  </div>
                  <div class="ml-3">
                    <p class="text-sm text-red-800">{{ errorMessage() }}</p>
                  </div>
                </div>
              </div>
            }

            <!-- UPI Payment Section -->
            <div class="mb-8">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">Pay with UPI</h3>
              
              <!-- UPI QR Code -->
              <div class="bg-gray-50 rounded-lg p-6 text-center mb-4">
                <div class="w-48 h-48 bg-white border-2 border-gray-300 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <div class="text-gray-500 text-center">
                    <svg class="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                    </svg>
                    <p class="text-sm">QR Code</p>
                    <p class="text-xs">Scan with any UPI app</p>
                  </div>
                </div>
                
                <!-- UPI ID -->
                <div class="bg-white rounded-lg p-3 border border-gray-200">
                  <p class="text-sm text-gray-600 mb-1">UPI ID:</p>
                  <p class="font-mono text-lg text-gray-900">koreanlearning@paytm</p>
                  <p class="text-sm text-gray-600 mt-1">Amount: ₹499</p>
                </div>
              </div>

              <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 class="font-medium text-blue-900 mb-2">Payment Instructions:</h4>
                <ol class="text-sm text-blue-800 space-y-1">
                  <li>1. Scan the QR code or use the UPI ID above</li>
                  <li>2. Pay exactly ₹499</li>
                  <li>3. Copy the transaction ID from your payment app</li>
                  <li>4. Enter the transaction ID below to verify payment</li>
                </ol>
              </div>
            </div>

            <!-- Payment Verification Form -->
            <form (ngSubmit)="submitPayment()" class="space-y-6">
              <div>
                <label for="transactionId" class="block text-sm font-medium text-gray-700 mb-2">
                  Transaction ID *
                </label>
                <input
                  id="transactionId"
                  type="text"
                  [(ngModel)]="transactionId"
                  name="transactionId"
                  required
                  [disabled]="isSubmitting()"
                  placeholder="Enter your UPI transaction ID"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-50 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label for="amount" class="block text-sm font-medium text-gray-700 mb-2">
                  Amount Paid *
                </label>
                <input
                  id="amount"
                  type="number"
                  [(ngModel)]="amount"
                  name="amount"
                  required
                  min="499"
                  max="499"
                  [disabled]="isSubmitting()"
                  placeholder="499"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-50 disabled:cursor-not-allowed"
                />
                <p class="text-sm text-gray-500 mt-1">Enter exactly 499</p>
              </div>

              <button
                type="submit"
                [disabled]="isFormInvalid() || isSubmitting()"
                class="w-full bg-primary-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed active:scale-95"
              >
                @if (isSubmitting()) {
                  <div class="flex items-center justify-center">
                    <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Verifying Payment...
                  </div>
                } @else {
                  Verify Payment
                }
              </button>
            </form>

            <!-- Support -->
            <div class="mt-8 text-center">
              <p class="text-sm text-gray-600">
                Having trouble? Contact us at 
                <a href="mailto:support@koreanlearning.com" class="text-primary-600 hover:text-primary-700">
                  support@koreanlearning.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PaymentComponent {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private router = inject(Router);

  // Signals
  transactionId = signal('');
  amount = signal(499);
  isSubmitting = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  // Computed
  isFormInvalid = computed(() => 
    !this.transactionId().trim() || 
    this.amount() !== 499
  );

  submitPayment(): void {
    if (this.isFormInvalid() || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const payment: PaymentRequest = {
      transaction_id: this.transactionId().trim(),
      amount: this.amount()
    };

    this.apiService.submitPayment(payment).subscribe({
      next: (response) => {
        this.isSubmitting.set(false);
        
        if (response.payment_verified) {
          this.successMessage.set('Payment verified successfully! Welcome to Premium! 🎉');
          
          // Update user status
          this.authService.updateUserData({ is_premium: true });
          
          // Redirect to dashboard after delay
          setTimeout(() => {
            this.router.navigate(['/dashboard']);
          }, 3000);
        } else {
          this.errorMessage.set('Payment verification failed. Please check your transaction ID and try again.');
        }
      },
      error: (error) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(
          error.message || 'Payment verification failed. Please try again or contact support.'
        );
      }
    });
  }
}