import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FavoritesService } from '../../services/favorites.service';
import { BookService } from '../../services/book.service';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './favorites.html',
  styleUrls: ['./favorites.css'],
})
export class FavoritesComponent {
  favorites: any[] = [];

  constructor(private fav: FavoritesService, public bookService: BookService) {
    this.favorites = this.fav.getAll();
    this.fav.favorites$.subscribe(() => (this.favorites = this.fav.getAll()));
  }

  remove(workId: string): void {
    this.fav.removeByWorkId(workId);
  }

  goHome(): void {
    window.location.href = '/';
  }

  goBack(): void {
    history.back();
  }
}
