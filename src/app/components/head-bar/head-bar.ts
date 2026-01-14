import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FavoritesService } from '../../services/favorites.service';
import { ReadingGoalComponent } from '../reading-goal/reading-goal';
import { ReadingGoalService } from '../../services/reading-goal.service';
import { Observable, Subscription } from 'rxjs';
import { Book } from '../../models/book';

@Component({
  selector: 'app-head-bar',
  standalone: true,
  imports: [CommonModule, RouterModule, ReadingGoalComponent],
  templateUrl: './head-bar.html',
  styleUrls: ['./head-bar.css'],
})
export class HeadBarComponent implements OnDestroy {
  favorites$: Observable<Book[]>;
  favoritesCount = 0;
  badgePulse = false;
  showGoal = false;

  private sub: Subscription | null = null;

  constructor(private fav: FavoritesService, public goal: ReadingGoalService) {
    this.favorites$ = this.fav.favorites$;
    this.sub = this.fav.favorites$.subscribe((list) => {
      const n = (list || []).length;
      if (n !== this.favoritesCount) {
        this.badgePulse = true;
        setTimeout(() => (this.badgePulse = false), 340);
      }
      this.favoritesCount = n;
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}

