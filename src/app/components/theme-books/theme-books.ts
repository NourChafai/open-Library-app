import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgForOf } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { BookService } from '../../services/book.service';
import { FavoritesService } from '../../services/favorites.service';
import { ToastService } from '../../services/toast.service';
import { SearchBarComponent } from '../search-bar/search-bar';

@Component({
  selector: 'app-theme-books',
  standalone: true,
  imports: [CommonModule, NgIf, NgForOf, RouterModule, SearchBarComponent],
  templateUrl: './theme-books.html',
  styleUrls: ['./theme-books.css'],
})
export class ThemeBooksComponent implements OnInit {
  subject = '';
  books: any[] = [];
  loading = false;
  errorMsg = '';
  themeLabel = '';
  themeIcon = '';

  private themeMap: Record<string, { label: string; icon: string }> = {
    fantasy: { label: 'Fantasy', icon: '🐉' },
    science_fiction: { label: 'Science Fiction', icon: '🚀' },
    mystery: { label: 'Mystery', icon: '🕵️' },
    romance: { label: 'Romance', icon: '💖' },
    history: { label: 'History', icon: '📜' },
    computers: { label: 'Computers', icon: '🖥️' },
    action: { label: 'Action', icon: '⚔️' },
  };

  constructor(private route: ActivatedRoute, public bookService: BookService, private fav: FavoritesService, private toast: ToastService) {}

  ngOnInit(): void {
    this.subject = this.route.snapshot.paramMap.get('subject') || '';
    const t = this.themeMap[this.subject];
    this.themeLabel = t?.label ?? this.subject;
    this.themeIcon = t?.icon ?? '📚';
    this.load();
  }

  onSearch(payload: { title: string; year?: number }): void {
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
      this.load();
      return;
    }

    obs.subscribe({
      next: (data: any) => {
        const docs = data?.docs ?? [];
        const favIds = new Set(this.fav.getAll().map((b) => this.bookService.extractWorkId(b.key)));
        this.books = docs.map((d: any) => ({
          key: d.key,
          title: d.title,
          edition_count: d.edition_count ?? 0,
          cover_id: d.cover_i ?? 0,
          first_publish_year: d.first_publish_year ?? 0,
          subtitle: d.subtitle,
          description: '',
          favorite: favIds.has(this.bookService.extractWorkId(d.key)),
        }));
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Erreur lors de la recherche.';
        this.loading = false;
      },
    });
  }

  onReset(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.errorMsg = '';
    this.bookService.getBooksBySubject(this.subject).subscribe({
      next: (data: any) => {
        const works = data?.works ?? [];
        const favIds = new Set(this.fav.getAll().map((b) => this.bookService.extractWorkId(b.key)));
        this.books = works.map((w: any) => ({ ...w, favorite: favIds.has(this.bookService.extractWorkId(w.key)) }));
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Erreur lors du chargement du thème.';
        this.loading = false;
      },
    });
  }

  toggleFavorite(ev: Event, b: any): void {
    ev.preventDefault();
    ev.stopPropagation();
    const added = this.fav.toggle({
      key: b.key,
      title: b.title,
      edition_count: b.edition_count ?? 0,
      cover_id: b.cover_id ?? 0,
      first_publish_year: b.first_publish_year ?? 0,
      subtitle: b.subtitle,
      description: b.description || '',
    });
    b.favorite = added;
    (b as any).pulse = true;
    setTimeout(() => ((b as any).pulse = false), 320);
    this.toast.show(added ? 'Ajouté aux favoris' : 'Retiré des favoris');
  }
}