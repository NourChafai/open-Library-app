import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly baseUrl = 'https://openlibrary.org';

  constructor(private http: HttpClient) {}

  // Liste par sujet (énoncé: computers) — supports paging via limit & offset
  getBooksList(page: number = 1, pageSize: number = 30): Observable<any> {
    const offset = Math.max(0, (page - 1) * pageSize);
    const params = new HttpParams().set('limit', String(pageSize)).set('offset', String(offset));
    return this.http.get<any>(`${this.baseUrl}/subjects/computers.json`, { params });
  }

  // Get works by subject (e.g., 'fantasy', 'computers')
  getBooksBySubject(subject: string): Observable<any> {
    const s = (subject || '').trim();
    if (!s) return this.http.get<any>(`${this.baseUrl}/subjects/computers.json`);
    return this.http.get<any>(`${this.baseUrl}/subjects/${encodeURIComponent(s)}.json`);
  }

  // Détails d’un livre par id work: /works/{id}.json
  getBookById(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/works/${id}.json`);
  }

  // Recherche par titre
  searchByTitle(title: string): Observable<any> {
    const params = new HttpParams().set('title', title).set('limit', '30');
    return this.http.get<any>(`${this.baseUrl}/search.json`, { params });
  }

  // Recherche par année (first_publish_year)
  searchByFirstPublishYear(year: number): Observable<any> {
    const params = new HttpParams()
      .set('first_publish_year', String(year))
      .set('limit', '30');
    return this.http.get<any>(`${this.baseUrl}/search.json`, { params });
  }

  // Recherche combinée
  searchByTitleAndYear(title: string, year: number): Observable<any> {
    let params = new HttpParams().set('limit', '30');
    if (title?.trim()) params = params.set('title', title.trim());
    if (year) params = params.set('first_publish_year', String(year));
    return this.http.get<any>(`${this.baseUrl}/search.json`, { params });
  }

  // URL cover
  coverUrlFromCoverId(coverId?: number): string {
    if (!coverId) return 'assets/no-cover.png';
    return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
  }

  // "/works/OL123W" -> "OL123W"
  extractWorkId(key: string): string {
    return (key || '').split('/').pop() || '';
  }
}
