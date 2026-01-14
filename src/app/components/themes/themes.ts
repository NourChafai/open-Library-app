import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-themes',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './themes.html',
  styleUrls: ['./themes.css'],
})
export class ThemesComponent {
  themes = [
    { key: 'fantasy', label: 'Fantasy', desc: 'Dragons, epic quests and magic.', icon: '🐉' },
    { key: 'science_fiction', label: 'Science Fiction', desc: 'Futures, space, and tech.', icon: '🚀' },
    { key: 'mystery', label: 'Mystery', desc: 'Detectives, puzzles, thrillers.', icon: '🕵️' },
    { key: 'romance', label: 'Romance', desc: 'Love stories and relationships.', icon: '💖' },
    { key: 'history', label: 'History', desc: 'Historical works and biographies.', icon: '📜' },
    { key: 'computers', label: 'Computers', desc: 'Tech and programming books.', icon: '🖥️' },
    { key: 'action', label: 'Action', desc: 'Fast paced adventures.', icon: '⚔️' },
  ];
}