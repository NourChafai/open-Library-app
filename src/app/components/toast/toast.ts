import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, ToastMessage } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.html',
  styleUrls: ['./toast.css'],
})
export class ToastComponent {
  messages: ToastMessage[] = [];

  constructor(private toast: ToastService) {
    this.toast.messages$.subscribe((m) => (this.messages = m));
  }

  dismiss(id: number) {
    this.toast.dismiss(id);
  }
}
