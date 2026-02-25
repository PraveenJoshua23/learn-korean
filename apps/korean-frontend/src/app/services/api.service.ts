import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { 
  Vocabulary, 
  VocabularyListResponse, 
  VocabularySearchParams 
} from '../models/vocabulary.model';
import { 
  Grammar, 
  GrammarListResponse, 
  GrammarSearchParams 
} from '../models/grammar.model';
import { 
  Progress, 
  ProgressUpdate, 
  ProgressStats, 
  StudySession 
} from '../models/progress.model';
import { 
  ChatMessage, 
  ChatRequest, 
  ChatResponse, 
  ChatHistoryResponse 
} from '../models/chat.model';
import { 
  PaymentRequest, 
  PaymentResponse, 
  PaymentStatus 
} from '../models/payment.model';
import { 
  UserProfileUpdate, 
  UserPreferencesUpdate, 
  UserBillingUpdate, 
  UserPasswordChange,
  User 
} from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = environment.apiUrl;

  // Vocabulary endpoints
  getVocabulary(params: VocabularySearchParams = {}): Observable<VocabularyListResponse> {
    let httpParams = new HttpParams();
    
    if (params.skip !== undefined) httpParams = httpParams.set('skip', params.skip.toString());
    if (params.limit !== undefined) httpParams = httpParams.set('limit', params.limit.toString());
    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.category) httpParams = httpParams.set('category', params.category);
    if (params.difficulty_level) httpParams = httpParams.set('difficulty_level', params.difficulty_level);

    return this.http.get<VocabularyListResponse>(`${this.apiUrl}/vocabulary/`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  getVocabularyItem(id: number): Observable<Vocabulary> {
    return this.http.get<Vocabulary>(`${this.apiUrl}/vocabulary/${id}`)
      .pipe(catchError(this.handleError));
  }

  // Grammar endpoints
  getGrammar(params: GrammarSearchParams = {}): Observable<Grammar[]> {
    let httpParams = new HttpParams();
    
    if (params.category) httpParams = httpParams.set('category', params.category);
    if (params.difficulty_level) httpParams = httpParams.set('difficulty_level', params.difficulty_level);

    return this.http.get<Grammar[]>(`${this.apiUrl}/grammar`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  getGrammarItem(id: number): Observable<Grammar> {
    return this.http.get<Grammar>(`${this.apiUrl}/grammar/${id}`)
      .pipe(catchError(this.handleError));
  }

  // Progress endpoints
  updateProgress(progressData: ProgressUpdate): Observable<Progress> {
    return this.http.post<Progress>(`${this.apiUrl}/progress/`, progressData)
      .pipe(catchError(this.handleError));
  }

  getProgress(): Observable<Progress[]> {
    return this.http.get<Progress[]>(`${this.apiUrl}/progress/`)
      .pipe(catchError(this.handleError));
  }

  getProgressStats(): Observable<ProgressStats> {
    return this.http.get<ProgressStats>(`${this.apiUrl}/progress/stats`)
      .pipe(catchError(this.handleError));
  }

  logStudySession(session: StudySession): Observable<any> {
    return this.http.post(`${this.apiUrl}/progress/study-session`, session)
      .pipe(catchError(this.handleError));
  }

  // Chat endpoints
  sendChatMessage(request: ChatRequest): Observable<ChatResponse> {
    return this.http.post<ChatResponse>(`${this.apiUrl}/chat`, request)
      .pipe(catchError(this.handleError));
  }

  getChatHistory(limit: number = 50): Observable<ChatHistoryResponse> {
    const params = new HttpParams().set('limit', limit.toString());
    return this.http.get<ChatHistoryResponse>(`${this.apiUrl}/chat/history`, { params })
      .pipe(catchError(this.handleError));
  }

  // Payment endpoints
  submitPayment(payment: PaymentRequest): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.apiUrl}/payments/submit`, payment)
      .pipe(catchError(this.handleError));
  }

  getPaymentStatus(): Observable<PaymentStatus> {
    return this.http.get<PaymentStatus>(`${this.apiUrl}/payments/status`)
      .pipe(catchError(this.handleError));
  }

  // User profile endpoints
  updateUserProfile(profileData: UserProfileUpdate): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/user/profile`, profileData)
      .pipe(catchError(this.handleError));
  }

  updateUserPreferences(preferencesData: UserPreferencesUpdate): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/user/preferences`, preferencesData)
      .pipe(catchError(this.handleError));
  }

  updateUserBilling(billingData: UserBillingUpdate): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/user/billing`, billingData)
      .pipe(catchError(this.handleError));
  }

  changeUserPassword(passwordData: UserPasswordChange): Observable<any> {
    return this.http.post(`${this.apiUrl}/user/change-password`, passwordData)
      .pipe(catchError(this.handleError));
  }

  deleteUserAccount(password: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/user/account`, { 
      body: { password } 
    }).pipe(catchError(this.handleError));
  }

  // Search functionality
  searchContent(query: string, contentType?: 'vocabulary' | 'grammar'): Observable<any> {
    let params = new HttpParams().set('q', query);
    if (contentType) {
      params = params.set('type', contentType);
    }
    
    return this.http.get(`${this.apiUrl}/search`, { params })
      .pipe(catchError(this.handleError));
  }

  // Statistics endpoints
  getUserStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/stats`)
      .pipe(catchError(this.handleError));
  }

  getLeaderboard(limit: number = 10): Observable<any> {
    const params = new HttpParams().set('limit', limit.toString());
    return this.http.get(`${this.apiUrl}/users/leaderboard`, { params })
      .pipe(catchError(this.handleError));
  }

  // Helper methods
  private handleError = (error: any): Observable<never> => {
    console.error('API Error:', error);
    
    // Handle authentication errors
    if (error.status === 401) {
      this.authService.logout();
    }
    
    // Extract meaningful error message
    let errorMessage = 'An unexpected error occurred';
    if (error.error?.detail) {
      errorMessage = error.error.detail;
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    return throwError(() => ({
      status: error.status,
      message: errorMessage,
      originalError: error
    }));
  };

  // Utility methods for common operations
  markAsLearned(contentType: 'vocabulary' | 'grammar', contentId: number): Observable<Progress> {
    return this.updateProgress({
      content_type: contentType,
      content_id: contentId,
      mastery_level: 100
    });
  }

  markAsReviewing(contentType: 'vocabulary' | 'grammar', contentId: number): Observable<Progress> {
    return this.updateProgress({
      content_type: contentType,
      content_id: contentId,
      mastery_level: 50
    });
  }

  // Batch operations
  batchUpdateProgress(updates: ProgressUpdate[]): Observable<Progress[]> {
    return this.http.post<Progress[]>(`${this.apiUrl}/progress/batch`, { updates })
      .pipe(catchError(this.handleError));
  }

  // Content recommendations
  getRecommendedContent(): Observable<any> {
    return this.http.get(`${this.apiUrl}/recommendations`)
      .pipe(catchError(this.handleError));
  }

  // Export user data
  exportUserData(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/export`)
      .pipe(catchError(this.handleError));
  }

  // Category endpoints
  getVocabularyCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/vocabulary/categories`)
      .pipe(catchError(this.handleError));
  }

  getCategoryStats(categoryId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/vocabulary/categories/${categoryId}/stats`)
      .pipe(catchError(this.handleError));
  }
}