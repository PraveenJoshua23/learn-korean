import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { MilestoneResponse } from '../models/milestone.model';

@Injectable({
  providedIn: 'root'
})
export class MilestoneService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getMilestones(): Observable<MilestoneResponse> {
    return this.http.get<MilestoneResponse>(`${this.apiUrl}/streak/milestones`);
  }
}