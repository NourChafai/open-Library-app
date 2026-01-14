import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-congrats',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './congrats.html',
  styleUrls: ['./congrats.css'],
})
export class CongratsComponent {
  @Input() message = "Félicitations ! T'as atteint ton objectif";
  @Output() close = new EventEmitter<void>();

  onClose() {
    this.close.emit();
  }
}
