import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { Vocabulary } from '../models/vocabulary.model';
import { Grammar } from '../models/grammar.model';

export interface Category {
  id: number;
  name: string;
  description: string;
  type: 'vocabulary' | 'grammar';
  color: string;
  order: number;
  created_at: string;
  updated_at: string;
}

export interface VocabularyCreateRequest {
  korean: string;
  english: string;
  pronunciation?: string;
  examples: string[];
  image_url?: string;
  category: string;
  difficulty_level: string;
}

export interface VocabularyUpdateRequest {
  korean?: string;
  english?: string;
  pronunciation?: string;
  examples?: string[];
  image_url?: string;
  category?: string;
  difficulty_level?: string;
}

export interface GrammarCreateRequest {
  title: string;
  explanation: string;
  examples: string[];
  category: string;
  difficulty_level: string;
}

export interface GrammarUpdateRequest {
  title?: string;
  explanation?: string;
  examples?: string[];
  category?: string;
  difficulty_level?: string;
}

export interface CategoryCreateRequest {
  name: string;
  description?: string;
  type: 'vocabulary' | 'grammar';
  color?: string;
  order?: number;
}

export interface CategoryUpdateRequest {
  name?: string;
  description?: string;
  type?: 'vocabulary' | 'grammar';
  color?: string;
  order?: number;
}

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = environment.apiUrl;

  // Vocabulary Management
  createVocabulary(data: VocabularyCreateRequest): Observable<Vocabulary> {
    return this.http
      .post<Vocabulary>(`${this.apiUrl}/admin/vocabulary`, data)
      .pipe(catchError(this.handleError));
  }

  updateVocabulary(
    id: number,
    data: VocabularyUpdateRequest,
  ): Observable<Vocabulary> {
    return this.http
      .put<Vocabulary>(`${this.apiUrl}/admin/vocabulary/${id}`, data)
      .pipe(catchError(this.handleError));
  }

  deleteVocabulary(id: number): Observable<{ message: string }> {
    return this.http
      .delete<{ message: string }>(`${this.apiUrl}/admin/vocabulary/${id}`)
      .pipe(catchError(this.handleError));
  }

  // Grammar Management
  createGrammar(data: GrammarCreateRequest): Observable<Grammar> {
    return this.http
      .post<Grammar>(`${this.apiUrl}/admin/grammar`, data)
      .pipe(catchError(this.handleError));
  }

  updateGrammar(id: number, data: GrammarUpdateRequest): Observable<Grammar> {
    return this.http
      .put<Grammar>(`${this.apiUrl}/admin/grammar/${id}`, data)
      .pipe(catchError(this.handleError));
  }

  deleteGrammar(id: number): Observable<{ message: string }> {
    return this.http
      .delete<{ message: string }>(`${this.apiUrl}/admin/grammar/${id}`)
      .pipe(catchError(this.handleError));
  }

  // Category Management
  getCategories(type?: 'vocabulary' | 'grammar'): Observable<Category[]> {
    const url = type
      ? `${this.apiUrl}/admin/categories?type=${type}`
      : `${this.apiUrl}/admin/categories`;
    return this.http.get<Category[]>(url).pipe(catchError(this.handleError));
  }

  createCategory(data: CategoryCreateRequest): Observable<Category> {
    return this.http
      .post<Category>(`${this.apiUrl}/admin/categories`, data)
      .pipe(catchError(this.handleError));
  }

  updateCategory(
    id: number,
    data: CategoryUpdateRequest,
  ): Observable<Category> {
    return this.http
      .put<Category>(`${this.apiUrl}/admin/categories/${id}`, data)
      .pipe(catchError(this.handleError));
  }

  getCategoryUsage(id: number): Observable<any> {
    return this.http
      .get(`${this.apiUrl}/admin/categories/${id}/usage`)
      .pipe(catchError(this.handleError));
  }

  reassignCategoryContent(sourceId: number, targetId: number): Observable<any> {
    return this.http
      .post(
        `${this.apiUrl}/admin/categories/${sourceId}/reassign?target_category_id=${targetId}`,
        {},
      )
      .pipe(catchError(this.handleError));
  }

  deleteCategory(
    id: number,
    force: boolean = false,
  ): Observable<{ message: string }> {
    const params = force ? '?force=true' : '';
    return this.http
      .delete<{
        message: string;
      }>(`${this.apiUrl}/admin/categories/${id}${params}`)
      .pipe(catchError(this.handleError));
  }

  getOrphanedContent(): Observable<any> {
    return this.http
      .get(`${this.apiUrl}/admin/categories/orphaned`)
      .pipe(catchError(this.handleError));
  }

  cleanupOrphanedContent(): Observable<any> {
    return this.http
      .post(`${this.apiUrl}/admin/categories/cleanup-orphaned`, {})
      .pipe(catchError(this.handleError));
  }

  // Error Handler
  private handleError = (error: any): Observable<never> => {
    console.error('Admin API Error:', error);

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
      originalError: error,
    }));
  };
}
