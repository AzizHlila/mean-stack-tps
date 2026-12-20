// Appels HTTP de l'API /reports (le token est ajouté par l'intercepteur)
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Report, ReportInput, ReportStats } from '../models/report';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/reports`;

  getAll() {
    return this.http.get<Report[]>(this.apiUrl);
  }

  getStats() {
    return this.http.get<ReportStats>(`${this.apiUrl}/stats`);
  }

  getById(id: string) {
    return this.http.get<Report>(`${this.apiUrl}/${id}`);
  }

  create(report: ReportInput) {
    return this.http.post<Report>(this.apiUrl, report);
  }

  update(id: string, report: ReportInput) {
    return this.http.put<Report>(`${this.apiUrl}/${id}`, report);
  }

  delete(id: string) {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  addComment(id: string, text: string) {
    return this.http.post<Report>(`${this.apiUrl}/${id}/comments`, { text });
  }
}
