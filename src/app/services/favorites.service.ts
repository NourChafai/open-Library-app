import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Book } from '../models/book';

const STORAGE_KEY = 'open_library_favorites';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private favs = new BehaviorSubject<Book[]>(this.load());
  public readonly favorites$ = this.favs.asObservable();

  private load(): Book[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Book[]) : [];
    } catch {
      return [];
    }
  }

  private save(list: Book[]) {
    this.favs.next(list);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // ignore
    }
  }

  getAll(): Book[] {
    return this.favs.getValue();
  }

  isFavorite(workId: string): boolean {
    return this.getAll().some((b) => this.extractWorkId(b.key) === workId);
  }

  add(book: Book) {
    const list = this.getAll();
    if (!list.some((b) => b.key === book.key)) {
      list.unshift(book);
      this.save(list);
    }
  }

  removeByWorkId(workId: string) {
    const list = this.getAll().filter((b) => this.extractWorkId(b.key) !== workId);
    this.save(list);
  }

  toggle(book: Book): boolean {
    const workId = this.extractWorkId(book.key);
    if (this.isFavorite(workId)) {
      this.removeByWorkId(workId);
      return false;
    } else {
      this.add(book);
      return true;
    }
  }

  private extractWorkId(key: string): string {
    return (key || '').split('/').pop() || '';
  }
}
