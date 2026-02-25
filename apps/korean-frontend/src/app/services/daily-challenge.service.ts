import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { DailyChallenge, DailyChallengeProgressUpdate, DailyChallengeProgressResponse } from '../models/daily-challenge.model';

@Injectable({
  providedIn: 'root'
})
export class DailyChallengeService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getDailyChallenge(): Observable<DailyChallenge> {
    return this.http.get<DailyChallenge>(`${this.apiUrl}/daily-challenge`);
  }

  updateProgress(update: DailyChallengeProgressUpdate): Observable<DailyChallengeProgressResponse> {
    return this.http.post<DailyChallengeProgressResponse>(`${this.apiUrl}/daily-challenge/progress`, update);
  }
}