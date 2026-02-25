import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  FSRSCard,
  StudyCard,
  StudySession,
  ReviewResult,
  FSRSPreferences,
  StudyStats,
  DeckStats,
  ContentType,
  SessionType,
  StartStudySessionRequest,
  StartStudySessionResponse,
  SubmitReviewRequest,
  SubmitReviewResponse,
  GetStatsResponse
} from '../models/fsrs.model';

@Injectable({
  providedIn: 'root'
})
export class FSRSService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // State management
  private currentSessionSubject = new BehaviorSubject<StudySession | null>(null);
  private studyStatsSubject = new BehaviorSubject<StudyStats | null>(null);
  private currentCardsSubject = new BehaviorSubject<StudyCard[]>([]);
  private currentCardIndexSubject = new BehaviorSubject<number>(0);

  // Public observables
  currentSession$ = this.currentSessionSubject.asObservable();
  studyStats$ = this.studyStatsSubject.asObservable();
  currentCards$ = this.currentCardsSubject.asObservable();
  currentCardIndex$ = this.currentCardIndexSubject.asObservable();

  // Computed observables
  currentCard$ = this.currentCards$.pipe(
    map(cards => {
      const index = this.currentCardIndexSubject.value;
      return cards.length > index ? cards[index] : null;
    })
  );

  hasNextCard$ = this.currentCards$.pipe(
    map(cards => {
      const index = this.currentCardIndexSubject.value;
      return cards.length > index + 1;
    })
  );

  sessionProgress$ = this.currentCards$.pipe(
    map(cards => {
      const index = this.currentCardIndexSubject.value;
      const total = cards.length;
      const completed = index;
      return {
        completed,
        total,
        percentage: total > 0 ? Math.round((completed / total) * 100) : 0
      };
    })
  );

  /**
   * Start a new study session
   */
  startStudySession(request: StartStudySessionRequest): Observable<StartStudySessionResponse> {
    return this.http.post<StartStudySessionResponse>(`${this.apiUrl}/fsrs/session/start`, request)
      .pipe(
        tap(response => {
          this.currentSessionSubject.next(response.session);
          this.currentCardsSubject.next(response.cards);
          this.currentCardIndexSubject.next(0);
          this.studyStatsSubject.next(response.stats);
        })
      );
  }

  /**
   * Submit a review for the current card
   */
  submitReview(review: ReviewResult): Observable<SubmitReviewResponse> {
    const session = this.currentSessionSubject.value;
    const cards = this.currentCardsSubject.value;
    const currentIndex = this.currentCardIndexSubject.value;

    if (!session || !cards.length || currentIndex >= cards.length) {
      throw new Error('No active study session or invalid card index');
    }

    const currentCard = cards[currentIndex];
    
    if (!session.id || !currentCard.fsrs_card.id) {
      throw new Error('Invalid session ID or card ID');
    }

    const request: SubmitReviewRequest = {
      session_id: Number(session.id),
      card_id: Number(currentCard.fsrs_card.id),
      grade: Number(review.grade),
      response_time_ms: Number(review.response_time_ms || 0)
    };

    return this.http.post<SubmitReviewResponse>(`${this.apiUrl}/fsrs/session/review`, request)
      .pipe(
        tap(response => {
          // Update the current card with new FSRS data
          const updatedCards = [...cards];
          updatedCards[currentIndex] = {
            ...currentCard,
            fsrs_card: response.updated_card
          };
          this.currentCardsSubject.next(updatedCards);

          // Move to next card or complete session
          const isLastCard = currentIndex >= cards.length - 1;
          
          if (response.session_complete || isLastCard) {
            this.completeSession(response.session_stats);
          } else {
            this.moveToNextCard();
          }
        })
      );
  }

  /**
   * Get due cards for study without starting a session
   */
  getDueCards(contentType: ContentType, limit?: number): Observable<StudyCard[]> {
    const params: any = { content_type: contentType };
    if (limit) params.limit = limit;

    return this.http.get<StudyCard[]>(`${this.apiUrl}/fsrs/cards/due`, { params });
  }

  /**
   * Get comprehensive study statistics
   */
  getStudyStats(): Observable<GetStatsResponse> {
    return this.http.get<GetStatsResponse>(`${this.apiUrl}/fsrs/stats`)
      .pipe(
        tap(response => {
          this.studyStatsSubject.next(response.overall_stats);
        })
      );
  }

  /**
   * Get user's FSRS preferences
   */
  getPreferences(): Observable<FSRSPreferences> {
    return this.http.get<FSRSPreferences>(`${this.apiUrl}/fsrs/preferences`);
  }

  /**
   * Update user's FSRS preferences
   */
  updatePreferences(preferences: Partial<FSRSPreferences>): Observable<FSRSPreferences> {
    return this.http.put<FSRSPreferences>(`${this.apiUrl}/fsrs/preferences`, preferences);
  }

  /**
   * Get cards by state for a specific content type
   */
  getCardsByState(contentType: ContentType, state: string): Observable<FSRSCard[]> {
    return this.http.get<FSRSCard[]>(`${this.apiUrl}/fsrs/cards/state/${state}`, {
      params: { content_type: contentType }
    });
  }

  /**
   * Reset a card's progress (for testing or admin purposes)
   */
  resetCard(cardId: number): Observable<FSRSCard> {
    return this.http.post<FSRSCard>(`${this.apiUrl}/fsrs/cards/${cardId}/reset`, {});
  }

  /**
   * Suspend/unsuspend a card
   */
  toggleCardSuspension(cardId: number, suspended: boolean): Observable<FSRSCard> {
    return this.http.post<FSRSCard>(`${this.apiUrl}/fsrs/cards/${cardId}/suspend`, { suspended });
  }

  /**
   * End the current study session
   */
  endCurrentSession(): Observable<StudySession> {
    const session = this.currentSessionSubject.value;
    if (!session) {
      throw new Error('No active study session');
    }

    return this.http.post<StudySession>(`${this.apiUrl}/fsrs/session/${session.id}/end`, {})
      .pipe(
        tap(completedSession => {
          this.completeSession(completedSession);
        })
      );
  }

  /**
   * Move to the next card in the current session
   */
  moveToNextCard(): void {
    const currentIndex = this.currentCardIndexSubject.value;
    const cards = this.currentCardsSubject.value;
    
    if (currentIndex < cards.length - 1) {
      this.currentCardIndexSubject.next(currentIndex + 1);
    }
  }

  /**
   * Move to the previous card in the current session
   */
  moveToPreviousCard(): void {
    const currentIndex = this.currentCardIndexSubject.value;
    
    if (currentIndex > 0) {
      this.currentCardIndexSubject.next(currentIndex - 1);
    }
  }

  /**
   * Skip the current card (mark as seen but not reviewed)
   */
  skipCurrentCard(): void {
    this.moveToNextCard();
  }

  /**
   * Complete the current study session
   */
  private completeSession(sessionStats?: StudySession): void {
    this.currentSessionSubject.next(null);
    this.currentCardsSubject.next([]);
    this.currentCardIndexSubject.next(0);
    
    // Refresh stats after session completion
    this.getStudyStats().subscribe();
  }

  /**
   * Clear all session state (for logout or app reset)
   */
  clearSessionState(): void {
    this.currentSessionSubject.next(null);
    this.currentCardsSubject.next([]);
    this.currentCardIndexSubject.next(0);
    this.studyStatsSubject.next(null);
  }

  /**
   * Get current session state for persistence
   */
  getCurrentSessionState() {
    return {
      session: this.currentSessionSubject.value,
      cards: this.currentCardsSubject.value,
      currentIndex: this.currentCardIndexSubject.value,
      stats: this.studyStatsSubject.value
    };
  }

  /**
   * Restore session state (for app refresh or navigation)
   */
  restoreSessionState(state: any): void {
    if (state.session) this.currentSessionSubject.next(state.session);
    if (state.cards) this.currentCardsSubject.next(state.cards);
    if (state.currentIndex !== undefined) this.currentCardIndexSubject.next(state.currentIndex);
    if (state.stats) this.studyStatsSubject.next(state.stats);
  }

  /**
   * Check if there's an active study session
   */
  hasActiveSession(): boolean {
    return this.currentSessionSubject.value !== null;
  }

  /**
   * Get quick stats for dashboard widgets
   */
  getQuickStats(): Observable<{due_today: number, new_available: number, study_streak: number}> {
    return this.http.get<any>(`${this.apiUrl}/fsrs/stats/quick`);
  }

  /**
   * Bulk import cards from existing vocabulary/grammar
   */
  importExistingContent(contentType: ContentType): Observable<{imported: number, skipped: number}> {
    return this.http.post<any>(`${this.apiUrl}/fsrs/import`, { content_type: contentType });
  }
}