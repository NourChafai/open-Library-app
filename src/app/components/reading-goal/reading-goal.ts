import { Component, OnInit } from '@angular/core';
import { CommonModule, NgForOf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReadingGoalService, Period } from '../../services/reading-goal.service';
import { ToastService } from '../../services/toast.service';
import { ConfirmModalComponent } from '../confirm-modal/confirm-modal';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-reading-goal',
  standalone: true,
  imports: [CommonModule, NgForOf, FormsModule, NgIf, ConfirmModalComponent],
  templateUrl: './reading-goal.html',
  styleUrls: ['./reading-goal.css'],
})
export class ReadingGoalComponent implements OnInit {
  period: Period = 'weekly';
  target = 5;

  finishedCount = 0;
  percent = 0;

  entries: Array<{ key: string; title: string; finishedAt: string }> = [];

  showConfirm = false;

  constructor(private goal: ReadingGoalService, private toast: ToastService) {}

  ngOnInit(): void {
    const g = this.goal.getGoal();
    this.period = g.period;
    this.target = g.target;
    this.refresh();
    this.goal.goal$.subscribe(() => this.refresh());
    this.goal.finished$.subscribe(() => this.refresh());
  }

  save(): void {
    this.goal.setGoal(this.period, this.target);
    this.refresh();
    try { this.toast.show('Objectif enregistré'); } catch {}
  }

  reset(): void {
    this.goal.resetGoal();
    this.period = 'weekly';
    this.target = 5;
    this.refresh();
    try { this.toast.show('Objectif réinitialisé'); } catch {}
  }

  confirmReset(): void {
    this.showConfirm = true;
  }

  refresh(): void {
    const p = this.period;
    const prog = this.goal.getProgress(p);
    this.finishedCount = prog.finished;
    this.percent = prog.percent;
    // limit to entries in period
    this.entries = this.goal.getFinishedEntries().filter((e) => this.goal['isInPeriod'] ? ((this.goal as any).isInPeriod(new Date(e.finishedAt), p, new Date())) : true);
  }
}