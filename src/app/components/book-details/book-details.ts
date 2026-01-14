import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { BookService } from '../../services';
import { FavoritesService } from '../../services/favorites.service';
import { ToastService } from '../../services/toast.service';
import { ReadingGoalService } from '../../services/reading-goal.service';
import { CongratsComponent } from '../congrats/congrats';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-book-details',
  standalone: true,
  imports: [CommonModule, RouterModule, NgIf, CongratsComponent],
  templateUrl: './book-details.html',
  styleUrls: ['./book-details.css'],
})
export class BookDetailsComponent implements OnInit {
  bookId = '';
  book: any = null;

  loading = false;
  errorMsg = '';
  coverUrl = 'assets/no-cover.png';

  isFavorite = false;
  detailPulse = false;

  // congrats modal
  showCongrats = false;
  congratsMessage = "Félicitations ! T'as atteint ton objectif";

  constructor(private route: ActivatedRoute, private bookService: BookService, private fav: FavoritesService, private toast: ToastService, private goal: ReadingGoalService) {}

  ngOnInit(): void {
    this.bookId = this.route.snapshot.paramMap.get('id') || '';
    this.loadBook();
  }

  private loadBook(): void {
    this.loading = true;
    this.errorMsg = '';

    this.bookService.getBookById(this.bookId).subscribe({
      next: (data: any) => {
        this.book = data;

        const coverId = Array.isArray(data?.covers) ? data.covers?.[0] : null;
        if (coverId) {
          this.coverUrl = `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
        }

        // set favorite state for this book
        const workId = this.bookService.extractWorkId(data?.key || '');
        this.isFavorite = this.fav.isFavorite(workId);

        this.loading = false;
      },

      error: () => {
        this.errorMsg = 'Livre introuvable ou erreur API.';
        this.loading = false;
      },
    });
  }

  getDescription(): string {
    const d = this.book?.description;
    if (!d) return 'Aucune description.';
    if (typeof d === 'string') return d;
    if (typeof d === 'object' && d.value) return d.value;
    return 'Aucune description.';
  }

  toggleFavorite(): void {
    if (!this.book) return;
    const added = this.fav.toggle({
      key: this.book.key,
      title: this.book.title || '',
      edition_count: this.book.edition_count ?? 0,
      cover_id: Array.isArray(this.book?.covers) ? this.book.covers[0] ?? 0 : 0,
      first_publish_year: this.book?.first_publish_date ? Number(this.book.first_publish_date) : 0,
      subtitle: this.book?.subtitle,
      description: this.getDescription(),
    });
    // pulse animation
    this.detailPulse = true;
    setTimeout(() => (this.detailPulse = false), 320);

    this.isFavorite = added;
    try { this.toast.show(added ? 'Ajouté aux favoris' : 'Retiré des favoris'); } catch {}
  }

  markAsRead(): void {
    if (!this.book) return;
    // mark in reading goal service
    const reached = this.goal.addFinished({
      key: this.book.key,
      title: this.book.title || '',
      edition_count: this.book.edition_count ?? 0,
      cover_id: Array.isArray(this.book?.covers) ? this.book.covers[0] ?? 0 : 0,
      first_publish_year: this.book?.first_publish_date ? Number(this.book.first_publish_date) : 0,
      subtitle: this.book?.subtitle,
      description: this.getDescription(),
    });
    // local flag
    (this.book as any).read = true;
    try { this.toast.show('Livre ajouté aux terminés'); } catch {}

    // Show modal only when this exact book caused progress to reach 100%
    const prog = this.goal.getProgress(this.goal.getGoal().period);
    const last = this.goal.getFinishedEntries()[0];
    if (reached && prog.percent >= 100 && last && last.key === this.book.key) {
      this.congratsMessage = "Félicitations ! T'as atteint ton objectif";
      this.showCongrats = true;
    } else if (reached) {
      // fallback toast for reached condition but not last
      try { this.toast.show("Félicitations ! T'as atteint ton objectif"); } catch {}
    }
  }

  goBack(): void {
    history.back();
  }
}


