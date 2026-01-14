import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgForOf } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BookService } from '../../services';
import { FavoritesService } from '../../services/favorites.service';
import { ToastService } from '../../services/toast.service';
import { Book } from '../../models/book';
import { SearchBarComponent } from '../search-bar/search-bar';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, NgIf, NgForOf, RouterModule, SearchBarComponent],
  templateUrl: './book-list.html',
  styleUrls: ['./book-list.css'],
})
export class BookListComponent implements OnInit {
  booksList: Book[] = [];
  loading = false;
  errorMsg = '';
  currentPage = 1;
  pageSize = 20;
  hasMore = true;
  isSearchMode = false;

  constructor(public bookService: BookService, private fav: FavoritesService, private toast: ToastService) {}

  ngOnInit(): void {
    this.loadDefaultBooks(1);
    this.fav.favorites$.subscribe(() => this.syncFavorites());
  }

  private syncFavorites() {
    const ids = new Set(this.fav.getAll().map((b) => this.bookService.extractWorkId(b.key)));
    this.booksList = this.booksList.map((b) => ({ ...b, favorite: ids.has(this.bookService.extractWorkId(b.key)) }));
  }


  loadDefaultBooks(page: number = 1): void {
    this.isSearchMode = false;
    this.loading = true;
    this.errorMsg = '';

    this.bookService.getBooksList(page, this.pageSize).subscribe({
      next: (data: any) => {
        const favIds = new Set(this.fav.getAll().map((b) => this.bookService.extractWorkId(b.key)));
        const works = (data?.works ?? []).map((w: any) => ({ ...w, favorite: favIds.has(this.bookService.extractWorkId(w.key)) }));
        if (page === 1) {
          this.booksList = works;
        } else {
          this.booksList = [...this.booksList, ...works];
        }
        this.currentPage = page;
        const total = data?.work_count ?? (works.length);
        this.hasMore = (this.currentPage * this.pageSize) < total && works.length > 0;
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Erreur lors du chargement des livres.';
        this.loading = false;
      },
    });
  }

  onSearch(payload: { title: string; year?: number }): void {
    this.isSearchMode = true;
    this.loading = true;
    this.errorMsg = '';

    const hasTitle = !!payload.title;
    const hasYear = !!payload.year;

    const obs =
      hasTitle && hasYear
        ? this.bookService.searchByTitleAndYear(payload.title, payload.year!)
        : hasTitle
        ? this.bookService.searchByTitle(payload.title)
        : hasYear
        ? this.bookService.searchByFirstPublishYear(payload.year!)
        : null;

    if (!obs) {
      this.onReset();
      return;
    }

    obs.subscribe({
      next: (data: any) => {
        const docs = data?.docs ?? [];
        const favIds = new Set(this.fav.getAll().map((b) => this.bookService.extractWorkId(b.key)));
        this.booksList = docs.map((d: any) => ({
          key: d.key,
          title: d.title,
          edition_count: d.edition_count ?? 0,
          cover_id: d.cover_i ?? 0,
          first_publish_year: d.first_publish_year ?? 0,
          subtitle: d.subtitle,
          description: '',
          favorite: favIds.has(this.bookService.extractWorkId(d.key)),
        }));
        this.currentPage = 1;
        this.hasMore = false; // search results are not paged for now
        this.loading = false;
      },

      error: () => {
        this.errorMsg = 'Erreur lors de la recherche.';
        this.loading = false;
      },
    });
  }

  onReset(): void {
    this.currentPage = 1;
    this.hasMore = true;
    this.loadDefaultBooks(1);
  }

  loadMore(): void {
    if (this.loading || !this.hasMore) return;
    this.loadDefaultBooks(this.currentPage + 1);
  }

  toggleFavorite(ev: Event, b: Book): void {
    ev.stopPropagation();
    ev.preventDefault();
    const added = this.fav.toggle(b);
    // simple pulse animation
    (b as any).pulse = true;
    setTimeout(() => ((b as any).pulse = false), 300);
    // update flag locally
    b.favorite = added;
    // show toast
    try { this.toast.show(added ? 'Ajouté aux favoris' : 'Retiré des favoris'); } catch {}
  }

  trackByKey(_: number, b: Book): string {
    return b.key;
  }
}

