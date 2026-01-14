import { Routes } from '@angular/router';
import { BookListComponent } from './components/book-list/book-list';
import { BookDetailsComponent } from './components/book-details/book-details';
import { FavoritesComponent } from './components/favorites/favorites';
import { ThemesComponent } from './components/themes/themes';
import { ThemeBooksComponent } from './components/theme-books/theme-books';

export const routes: Routes = [
  { path: '', component: BookListComponent },
  { path: 'book/:id', component: BookDetailsComponent },
  { path: 'favorites', component: FavoritesComponent },
  { path: 'themes', component: ThemesComponent },
  { path: 'themes/:subject', component: ThemeBooksComponent },
  { path: '**', redirectTo: '' },
];

