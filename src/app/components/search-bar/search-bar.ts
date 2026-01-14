import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search-bar.html',
  styleUrls: ['./search-bar.css'],
})
export class SearchBarComponent {
  title = '';
  year?: number;

  @Output() search = new EventEmitter<{ title: string; year?: number }>();
  @Output() reset = new EventEmitter<void>();

  onSearch(): void {
    const t = this.title.trim();
    const y = this.year ? Number(this.year) : undefined;
    this.search.emit({ title: t, year: y });
  }

  onReset(): void {
    this.title = '';
    this.year = undefined;
    this.reset.emit();
  }
}


