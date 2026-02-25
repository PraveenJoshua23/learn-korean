import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50 font-sans">
      <!-- Navbar -->
      <nav class="absolute top-0 left-0 w-full z-50 px-6 py-6">
        <div class="max-w-7xl mx-auto flex justify-between items-center">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20 shadow-lg">
              <span class="text-2xl">🇰🇷</span>
            </div>
            <span class="text-2xl font-extrabold text-white tracking-tight drop-shadow-md">KoreanLearn</span>
          </div>
          <div class="flex items-center gap-4">
            <button 
              (click)="navigateToLogin()" 
              class="px-6 py-2.5 text-white font-semibold hover:bg-white/10 rounded-xl transition-all duration-200 backdrop-blur-sm"
            >
              Login
            </button>
            <button 
              (click)="navigateToRegister()" 
              class="px-6 py-2.5 bg-white text-primary-600 font-bold rounded-xl hover:bg-blue-50 hover:scale-105 transition-all duration-200 shadow-lg"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      <!-- Hero Section -->
      <div class="relative bg-gradient-to-br from-primary-600 to-primary-800 text-white overflow-hidden rounded-b-[4rem] shadow-2xl pb-32 pt-40">
        <!-- Decorative Background Elements -->
        <div class="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div class="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/10 blur-3xl animate-pulse"></div>
          <div class="absolute top-1/2 -right-24 w-80 h-80 rounded-full bg-korean-red/30 blur-3xl animate-pulse delay-700"></div>
          <div class="absolute bottom-0 left-1/3 w-64 h-64 rounded-full bg-blue-400/20 blur-3xl"></div>
          
          <!-- Floating Characters -->
          <div class="absolute top-32 left-[10%] text-6xl font-black text-white/10 transform -rotate-12 animate-float">가</div>
          <div class="absolute top-40 right-[15%] text-8xl font-black text-white/10 transform rotate-12 animate-float delay-1000">한</div>
          <div class="absolute bottom-32 left-[20%] text-7xl font-black text-white/10 transform rotate-6 animate-float delay-500">글</div>
        </div>

        <div class="relative max-w-7xl mx-auto px-6 text-center z-10">
          <div class="inline-block px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-sm font-bold mb-8 border border-white/20 shadow-sm animate-bounce-subtle">
            🚀 The #1 Way to Master Korean
          </div>
          
          <h1 class="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight drop-shadow-sm">
            Master Korean with <br/>
            <span class="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-300">AI-Powered Magic</span>
          </h1>
          
          <p class="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto mb-12 leading-relaxed font-medium">
            Experience the future of language learning. Chat with AI, master vocabulary, and perfect your grammar—all in one beautiful place.
          </p>
          
          <div class="flex flex-col sm:flex-row gap-5 justify-center items-center">
            <button 
              (click)="navigateToRegister()" 
              class="group relative px-8 py-4 bg-white text-primary-600 text-lg font-bold rounded-2xl hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden"
            >
              <div class="absolute inset-0 bg-gradient-to-r from-blue-50 to-indigo-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span class="relative flex items-center gap-2">
                Start Learning Free 
                <span class="group-hover:translate-x-1 transition-transform duration-200">→</span>
              </span>
            </button>
            <button 
              class="px-8 py-4 bg-primary-700/50 text-white text-lg font-bold rounded-2xl hover:bg-primary-700 hover:scale-105 transition-all duration-300 backdrop-blur-sm border border-white/10"
            >
              Watch Demo
            </button>
          </div>
        </div>
      </div>

      <!-- Features Grid -->
      <div class="max-w-7xl mx-auto px-6 -mt-20 relative z-20 pb-24">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <!-- AI Chat Feature -->
          <div class="bg-white rounded-[2.5rem] p-8 shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 group">
            <div class="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 text-white">
              🤖
            </div>
            <h3 class="text-2xl font-bold text-gray-900 mb-3">AI Chat Partner</h3>
            <p class="text-gray-500 leading-relaxed mb-6">
              Practice real conversations with our advanced AI tutor. Get instant feedback and corrections anytime, anywhere.
            </p>
            <div class="flex items-center text-indigo-600 font-bold text-sm uppercase tracking-wider">
              <span class="w-2 h-2 bg-indigo-500 rounded-full mr-2"></span>
              Real-time Practice
            </div>
          </div>

          <!-- Vocabulary Feature -->
          <div class="bg-white rounded-[2.5rem] p-8 shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 group">
            <div class="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 text-white">
              �
            </div>
            <h3 class="text-2xl font-bold text-gray-900 mb-3">Smart Vocabulary</h3>
            <p class="text-gray-500 leading-relaxed mb-6">
              Learn words that matter with our spaced repetition system. Master pronunciation and usage in context.
            </p>
            <div class="flex items-center text-blue-600 font-bold text-sm uppercase tracking-wider">
              <span class="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
              Scientific Learning
            </div>
          </div>

          <!-- Grammar Feature -->
          <div class="bg-white rounded-[2.5rem] p-8 shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 group">
            <div class="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 text-white">
              ⚡
            </div>
            <h3 class="text-2xl font-bold text-gray-900 mb-3">Grammar Mastery</h3>
            <p class="text-gray-500 leading-relaxed mb-6">
              Understand the logic behind Korean sentences. Clear explanations and interactive exercises make grammar easy.
            </p>
            <div class="flex items-center text-orange-600 font-bold text-sm uppercase tracking-wider">
              <span class="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
              Structured Path
            </div>
          </div>
        </div>

        <!-- Social Proof / Stats Section -->
        <div class="mt-24 text-center">
          <h2 class="text-3xl font-bold text-gray-900 mb-12">Why learners love us</h2>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div class="p-6 bg-white rounded-3xl shadow-sm border border-gray-100">
              <div class="text-4xl font-black text-primary-600 mb-2">10k+</div>
              <div class="text-gray-500 font-medium">Active Learners</div>
            </div>
            <div class="p-6 bg-white rounded-3xl shadow-sm border border-gray-100">
              <div class="text-4xl font-black text-korean-red mb-2">500+</div>
              <div class="text-gray-500 font-medium">Daily Lessons</div>
            </div>
            <div class="p-6 bg-white rounded-3xl shadow-sm border border-gray-100">
              <div class="text-4xl font-black text-green-500 mb-2">98%</div>
              <div class="text-gray-500 font-medium">Satisfaction Rate</div>
            </div>
            <div class="p-6 bg-white rounded-3xl shadow-sm border border-gray-100">
              <div class="text-4xl font-black text-purple-500 mb-2">24/7</div>
              <div class="text-gray-500 font-medium">AI Support</div>
            </div>
          </div>
        </div>

        <!-- Bottom CTA -->
        <div class="mt-24 relative overflow-hidden bg-gray-900 rounded-[3rem] p-12 text-center shadow-2xl">
          <div class="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20">
            <div class="absolute top-0 right-0 w-96 h-96 bg-primary-500 rounded-full blur-3xl"></div>
            <div class="absolute bottom-0 left-0 w-96 h-96 bg-korean-red rounded-full blur-3xl"></div>
          </div>
          
          <div class="relative z-10">
            <h2 class="text-4xl md:text-5xl font-bold text-white mb-6">Ready to start your journey?</h2>
            <p class="text-gray-400 text-xl mb-10 max-w-2xl mx-auto">
              Join our community today and take the first step towards fluency. It's free to get started!
            </p>
            <button 
              (click)="navigateToRegister()" 
              class="px-10 py-5 bg-gradient-to-r from-primary-500 to-primary-600 text-white text-xl font-bold rounded-2xl hover:scale-105 hover:shadow-xl transition-all duration-300"
            >
              Create Free Account
            </button>
            <p class="mt-6 text-gray-500 text-sm font-medium">No credit card required • Cancel anytime</p>
          </div>
        </div>

        <!-- Footer -->
        <footer class="mt-24 border-t border-gray-200 pt-12 pb-8 text-center">
          <div class="flex items-center justify-center gap-2 mb-6 opacity-50 grayscale hover:grayscale-0 transition-all duration-300">
            <span class="text-2xl">🇰🇷</span>
            <span class="font-bold text-gray-900">KoreanLearn</span>
          </div>
          <p class="text-gray-500 text-sm">
            © 2025 KoreanLearn. Made with ❤️ for language learners.
          </p>
        </footer>
      </div>
    </div>
  `,
  styles: [`
    @keyframes float {
      0%, 100% { transform: translateY(0) rotate(var(--tw-rotate)); }
      50% { transform: translateY(-20px) rotate(var(--tw-rotate)); }
    }
    .animate-float {
      animation: float 6s ease-in-out infinite;
    }
    .animate-bounce-subtle {
      animation: bounce 3s infinite;
    }
    @keyframes bounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }
  `]
})
export class LandingComponent {
  constructor(private router: Router) {}

  navigateToLogin() {
    this.router.navigate(['/login']);
  }

  navigateToRegister() {
    this.router.navigate(['/register']);
  }
}
