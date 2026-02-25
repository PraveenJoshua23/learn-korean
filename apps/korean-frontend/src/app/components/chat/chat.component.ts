import {
  Component,
  inject,
  signal,
  computed,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewChecked,
  model,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { marked } from 'marked';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ChatMessage, ChatRequest } from '../../models/chat.model';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="flex custom-height bg-white overflow-hidden">
      <!-- Sidebar -->
      <div class="w-64 bg-gray-900 text-white flex flex-col h-full">
        <!-- Sidebar Header -->
        <!-- <div class="p-4 border-b border-gray-700 flex-shrink-0">
          <h2 class="text-lg font-semibold">Korean Chat</h2>
        </div> -->

        <!-- Chat Info -->
        <div class="p-4 flex-1 flex flex-col">
          <div class="text-sm text-gray-300 mb-4">
            <p>🤖 Korean AI Tutor</p>
            <p class="text-xs text-gray-400 mt-1">Ready to help you learn</p>
          </div>

          <!-- Spacer to push content to bottom -->
          <div class="flex-1"></div>

          @if (!authService.isPremium()) {
          <div class="bg-gray-800 rounded-lg p-3 mb-4">
            <div class="text-xs text-gray-400 mb-2">
              Messages: {{ messageCount() }} / 50
            </div>
            <div class="w-full bg-gray-700 rounded-full h-1.5 mb-2">
              <div
                class="h-1.5 rounded-full transition-all duration-300"
                [class]="
                  messageCount() >= 50
                    ? 'bg-red-500'
                    : messageCount() >= 40
                    ? 'bg-yellow-500'
                    : 'bg-green-500'
                "
                [style.width.%]="(messageCount() / 50) * 100"
              ></div>
            </div>
            @if (messageCount() >= 50) {
            <p class="text-yellow-400 text-xs mb-2">Limit reached</p>
            } @else if (messageCount() >= 40) {
            <p class="text-orange-400 text-xs mb-2">
              {{ 50 - messageCount() }} messages left
            </p>
            }
          </div>

          <!-- Premium Upgrade Button -->
          <a
            routerLink="/payment"
            class="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:from-purple-700 hover:to-pink-700 transition-all duration-200 text-center block"
          >
            ✨ Upgrade to Premium
          </a>
          }
        </div>
      </div>

      <!-- Main Chat Area -->
      <div class="flex-1 flex flex-col h-full">
        <!-- Messages Area -->
        <div
          #messagesContainer
          class="flex-1 overflow-y-auto p-4 space-y-4 min-h-0"
        >
          @if (isLoadingHistory()) {
          <div class="text-center py-8">
            <svg
              class="animate-spin h-6 w-6 text-gray-400 mx-auto mb-2"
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
            <p class="text-gray-500 text-sm">Loading chat history...</p>
          </div>
          } @else {
          <!-- Welcome Message -->
          @if (messages().length === 0) {
          <div class="max-w-3xl mx-auto">
            <div class="flex items-start space-x-3">
              <div
                class="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0"
              >
                AI
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-gray-800 text-sm leading-relaxed p-4 rounded-md bg-[aliceblue] prose prose-sm max-w-none">
                  <div [innerHTML]="getWelcomeMessage()"></div>
                </div>
              </div>
            </div>
          </div>
          }

          <!-- Chat Messages -->
          @for (message of messages(); track message.id) {
          <div class="max-w-3xl mx-auto">
            <!-- User Message -->
            <div class="flex items-start space-x-3 mb-4">
              <div
                class="w-7 h-7 bg-gray-700 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0"
              >
                You
              </div>
              <div class=" min-w-0">
                <div
                  class="text-gray-800 text-sm leading-relaxed p-4 rounded-md bg-gray-200"
                >
                  {{ message.message }}
                </div>
                <p class="text-gray-400 text-xs mt-1">
                  {{ formatTime(message.timestamp) }}
                </p>
              </div>
            </div>

            <!-- AI Response -->
            <div class="flex items-start space-x-3">
              <div
                class="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0"
              >
                AI
              </div>
              <div class="flex-1 min-w-0">
                <div
                  class="text-gray-800 text-sm leading-relaxed p-4 rounded-md bg-[aliceblue] prose prose-sm max-w-none"
                >
                  @if (typingMessageId() === message.id) {
                  <div [innerHTML]="parseMarkdown(displayedResponse())"></div>
                  <span class="animate-pulse">|</span>
                  } @else {
                  <div [innerHTML]="parseMarkdown(message.response)"></div>
                  }
                </div>
              </div>
            </div>
          </div>
          }

          <!-- Typing Indicator -->
          @if (isLoading()) {
          <div class="max-w-3xl mx-auto">
            <div class="flex items-start space-x-3">
              <div
                class="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0"
              >
                AI
              </div>
              <div class="flex-1">
                <div class="flex space-x-1 py-2">
                  <div
                    class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                  ></div>
                  <div
                    class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style="animation-delay: 0.1s"
                  ></div>
                  <div
                    class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style="animation-delay: 0.2s"
                  ></div>
                </div>
              </div>
            </div>
          </div>
          } }
        </div>

        <!-- Input Area -->
        <div class="border-t border-gray-200 p-4 flex-shrink-0 bg-white">
          <div class="max-w-4xl mx-auto">
            @if (!authService.isPremium() && messageCount() >= 50) {
            <div
              class="mb-3 bg-yellow-50 border border-yellow-200 rounded-lg p-3"
            >
              <p class="text-yellow-800 text-sm">
                You've reached your message limit (50 messages).
                <a
                  routerLink="/payment"
                  class="text-yellow-900 underline hover:text-yellow-700"
                  >Upgrade to Premium</a
                >
                for unlimited chat!
              </p>
            </div>
            }

            <form (submit)="sendMessage($event)" class="flex space-x-3">
              <input
                type="text"
                [value]="userInput()"
                (input)="userInput.set($any($event.target).value)"
                placeholder="Message Korean AI Tutor..."
                [disabled]="!canType()"
                class="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed resize-none"
              />
              <button
                type="submit"
                [disabled]="!canSend()"
                class="bg-gray-200 hover:bg-gray-300 text-gray-700 p-3 rounded-xl transition-all duration-200 disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-400"
              >
                @if (isLoading()) {
                <svg
                  class="w-5 h-5 animate-spin"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  ></path>
                </svg>
                } @else {
                <svg
                  class="w-5 h-5 rotate-90"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  ></path>
                </svg>
                }
              </button>
            </form>

            <!-- Quick Suggestions -->
            @if (messages().length === 0) {
            <div class="mt-3">
              <p class="text-gray-500 text-sm mb-2">Try asking about:</p>
              <div class="flex flex-wrap gap-2">
                <button
                  (click)="sendQuickMessage('안녕하세요')"
                  [disabled]="!canType()"
                  class="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-sm hover:bg-gray-200 transition-colors duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                >
                  안녕하세요
                </button>
                <button
                  (click)="sendQuickMessage('Korean grammar help')"
                  [disabled]="!canType()"
                  class="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-sm hover:bg-gray-200 transition-colors duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                >
                  Grammar help
                </button>
                <button
                  (click)="sendQuickMessage('Practice conversation')"
                  [disabled]="!canType()"
                  class="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-sm hover:bg-gray-200 transition-colors duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                >
                  Practice conversation
                </button>
              </div>
            </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    .custom-height {
      height: calc(100vh - 65px);
    }
    
    .prose {
      color: inherit;
    }
    
    .prose h1,
    .prose h2,
    .prose h3,
    .prose h4,
    .prose h5,
    .prose h6 {
      color: #1f2937;
      font-weight: 600;
      margin-top: 1rem;
      margin-bottom: 0.5rem;
      line-height: 1.4;
    }
    
    .prose h1 { font-size: 1.1rem; }
    .prose h2 { font-size: 1.05rem; }
    .prose h3 { font-size: 1rem; }
    .prose h4 { font-size: 0.95rem; }
    
    .prose p {
      margin: 0.5rem 0;
      line-height: 1.6;
    }
    
    .prose ul,
    .prose ol {
      margin: 0.5rem 0;
      padding-left: 1.5rem;
    }
    
    .prose li {
      margin: 0.25rem 0;
    }
    
    .prose strong {
      font-weight: 600;
      color: #1f2937;
    }
    
    .prose em {
      font-style: italic;
      color: #4b5563;
    }
    
    .prose code {
      background-color: #f3f4f6;
      padding: 0.125rem 0.25rem;
      border-radius: 0.25rem;
      font-size: 0.9em;
      font-family: 'Courier New', monospace;
      color: #dc2626;
    }
    
    .prose pre {
      background-color: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 0.375rem;
      padding: 1rem;
      overflow-x: auto;
      margin: 0.5rem 0;
    }
    
    .prose pre code {
      background-color: transparent;
      padding: 0;
      color: #1f2937;
    }
    
    .prose blockquote {
      border-left: 4px solid #d1d5db;
      padding-left: 1rem;
      margin: 1rem 0;
      font-style: italic;
      color: #6b7280;
    }
    
    .prose hr {
      border: none;
      border-top: 1px solid #e5e7eb;
      margin: 1rem 0;
    }
    
    .prose a {
      color: #2563eb;
      text-decoration: underline;
    }
    
    .prose a:hover {
      color: #1d4ed8;
    }
  `,
})
export class ChatComponent implements OnInit, AfterViewChecked {
  private apiService = inject(ApiService);
  private sanitizer = inject(DomSanitizer);
  authService = inject(AuthService);

  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  // Signals
  messages = signal<ChatMessage[]>([]);
  userInput = model('');
  isLoading = signal(false);
  isLoadingHistory = signal(true);
  typingMessageId = signal<number | null>(null);
  displayedResponse = signal('');
  private fullResponse = signal('');

  // Computed
  messageCount = computed(() => this.messages().length);
  // Separate computed for input enabled state and send button enabled state
  canType = computed(
    () =>
      !this.isLoading() &&
      (this.authService.isPremium() || this.messageCount() < 50)
  );

  canSend = computed(() => this.canType() && this.userInput().trim() !== '');

  // Auto-scroll effect
  private shouldScrollToBottom = false;

  ngOnInit(): void {
    this.loadChatHistory();
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  private loadChatHistory(): void {
    this.apiService.getChatHistory(50).subscribe({
      next: (response) => {
        this.messages.set(response.messages);
        this.isLoadingHistory.set(false);
        this.shouldScrollToBottom = true;
      },
      error: (error) => {
        console.error('Error loading chat history:', error);
        this.isLoadingHistory.set(false);
      },
    });
  }

  sendMessage(event?: Event): void {
    if (event) {
      event.preventDefault();
    }
    if (!this.canSend()) return;

    const message = this.userInput().trim();
    this.userInput.set('');
    this.isLoading.set(true);

    const request: ChatRequest = { message };

    this.apiService.sendChatMessage(request).subscribe({
      next: (response) => {
        // Add the new message to the list
        const newMessage: ChatMessage = {
          id: response.id,
          user_id: 0, // Will be set by backend
          message: response.message,
          response: response.response,
          timestamp: response.timestamp,
          created_at: new Date().toISOString(),
        };

        this.messages.set([...this.messages(), newMessage]);
        this.isLoading.set(false);

        // Start typing effect for this message
        this.startTypingEffect(newMessage.id, response.response);
        this.shouldScrollToBottom = true;
      },
      error: (error) => {
        console.error('Error sending message:', error);
        this.isLoading.set(false);

        // Add error message
        const errorMessage: ChatMessage = {
          id: Date.now(),
          user_id: 0,
          message: message,
          response: 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date().toISOString(),
          created_at: new Date().toISOString(),
        };

        this.messages.set([...this.messages(), errorMessage]);
        this.shouldScrollToBottom = true;
      },
    });
  }

  private startTypingEffect(messageId: number, fullText: string): void {
    this.typingMessageId.set(messageId);
    this.fullResponse.set(fullText);
    this.displayedResponse.set('');

    let currentIndex = 0;
    const typingSpeed = 20; // milliseconds per character

    const typeNextChar = () => {
      if (
        currentIndex < fullText.length &&
        this.typingMessageId() === messageId
      ) {
        this.displayedResponse.set(fullText.substring(0, currentIndex + 1));
        currentIndex++;
        setTimeout(typeNextChar, typingSpeed);
      } else {
        // Typing finished
        this.typingMessageId.set(null);
        this.displayedResponse.set('');
      }
    };

    typeNextChar();
  }

  sendQuickMessage(message: string): void {
    this.userInput.set(message);
    this.sendMessage();
  }

  private scrollToBottom(): void {
    try {
      this.messagesContainer.nativeElement.scrollTop =
        this.messagesContainer.nativeElement.scrollHeight;
    } catch (err) {
      console.error('Error scrolling to bottom:', err);
    }
  }

  formatTime(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  parseMarkdown(text: string): SafeHtml {
    if (!text) return '';
    
    // Configure marked options
    marked.setOptions({
      breaks: true,
      gfm: true,
    });
    
    const html = marked.parse(text);
    return this.sanitizer.bypassSecurityTrustHtml(html as string);
  }

  getWelcomeMessage(): SafeHtml {
    const welcomeText = "안녕하세요! Hello! I'm your Korean learning assistant. Ask me anything about Korean language, culture, or practice conversation with me!";
    return this.parseMarkdown(welcomeText);
  }
}
