import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Book } from '../models/book';

export type Period = 'weekly' | 'monthly' | 'yearly';

export interface Goal {
  period: Period;
  target: number;
}

export interface FinishedEntry {
  key: string;
  title: string;
  finishedAt: string; // ISO
}

@Injectable({ providedIn: 'root' })
export class ReadingGoalService {
  private readonly goalKey = 'reading_goal';
  private readonly finishedKey = 'reading_finished';

  private goalState = new BehaviorSubject<Goal>({ period: 'weekly', target: 5 });
  goal$ = this.goalState.asObservable();

  private finishedState = new BehaviorSubject<FinishedEntry[]>([]);
  finished$ = this.finishedState.asObservable();

  constructor() {
    try {
      const raw = localStorage.getItem(this.goalKey);
      if (raw) this.goalState.next(JSON.parse(raw));
    } catch (e) {
      // ignore
    }

    try {
      const raw = localStorage.getItem(this.finishedKey);
      if (raw) this.finishedState.next(JSON.parse(raw));
    } catch (e) {
      // ignore
    }
  }

  setGoal(period: Period, target: number) {
    const g: Goal = { period, target: Math.max(1, Math.floor(target)) };
    this.goalState.next(g);
    try {
      localStorage.setItem(this.goalKey, JSON.stringify(g));
    } catch (e) {}
  }

  getGoal(): Goal {
    return this.goalState.getValue();
  }

  addFinished(book: Book): boolean {
    if (!book || !book.key) return false;
    const currentGoal = this.getGoal();
    const period = currentGoal.period;
    const before = this.getFinishedCount(period);

    const entry: FinishedEntry = { key: book.key, title: book.title || '', finishedAt: new Date().toISOString() };
    const list = [entry, ...this.finishedState.getValue()];
    this.finishedState.next(list);
    try {
      localStorage.setItem(this.finishedKey, JSON.stringify(list));
    } catch (e) {}

    const after = this.getFinishedCount(period);
    // return true if we just crossed or reached the target
    return before < currentGoal.target && after >= currentGoal.target;
  }

  getFinishedEntries(): FinishedEntry[] {
    return this.finishedState.getValue();
  }

  clearFinished(): void {
    this.finishedState.next([]);
    try {
      localStorage.removeItem(this.finishedKey);
    } catch (e) {}
  }

  resetGoal(): void {
    this.setGoal('weekly', 5);
    this.clearFinished();
  }

  // count finished entries within the current period
  getFinishedCount(period: Period): number {
    const entries = this.getFinishedEntries();
    const now = new Date();
    return entries.filter((e) => this.isInPeriod(new Date(e.finishedAt), period, now)).length;
  }

  getProgress(period: Period): { finished: number; target: number; percent: number } {
    const goal = this.getGoal();
    const target = goal.period === period ? goal.target : this.getGoalFor(period).target;
    const finished = this.getFinishedCount(period);
    const percent = target > 0 ? Math.min(100, Math.round((finished / target) * 100)) : 0;
    return { finished, target, percent };
  }

  getGoalFor(period: Period): Goal {
    const g = this.getGoal();
    return g.period === period ? g : { period, target: g.target };
  }

  private isInPeriod(d: Date, period: Period, reference = new Date()): boolean {
    if (period === 'yearly') return d.getFullYear() === reference.getFullYear();
    if (period === 'monthly') return d.getFullYear() === reference.getFullYear() && d.getMonth() === reference.getMonth();
    // weekly: same ISO week (approx): compare based on week start (Monday)
    const startOfWeek = new Date(reference);
    const day = startOfWeek.getDay(); // 0..6 (Sun..Sat)
    const diff = (day + 6) % 7; // convert to Monday=0
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(startOfWeek.getDate() - diff);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 7);
    return d >= startOfWeek && d < endOfWeek;
  }
}
