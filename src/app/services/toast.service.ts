import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastMessage { id: number; text: string }

@Injectable({ providedIn: 'root' })
export class ToastService {
  private counter = 1;
  private messages = new BehaviorSubject<ToastMessage[]>([]);
  messages$ = this.messages.asObservable();

  show(text: string, timeout = 3000) {
    const msg: ToastMessage = { id: this.counter++, text };
    this.messages.next([...this.messages.getValue(), msg]);
    setTimeout(() => this.dismiss(msg.id), timeout);
  }

  dismiss(id: number) {
    this.messages.next(this.messages.getValue().filter((m) => m.id !== id));
  }
}
