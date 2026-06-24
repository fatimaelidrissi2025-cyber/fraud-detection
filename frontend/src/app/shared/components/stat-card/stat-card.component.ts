import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stat-card">
      <div class="stat-top">
        <div class="stat-icon" [style.background]="iconBg">
          <ng-content></ng-content>
        </div>
        <span class="delta" [ngClass]="deltaClass">{{ delta }}</span>
      </div>
      <div class="stat-label">{{ label }}</div>
      <div class="stat-value">{{ value }}</div>
    </div>
  `,
  styles: [`
    .stat-card {
      background: #0d1f2d;
      border: 1px solid #1e2d3d;
      border-radius: 12px;
      padding: 16px;
    }
    .stat-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 14px;
    }
    .stat-icon {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .delta { font-size: 12px; font-weight: 600; }
    .up    { color: #3fb950; }
    .down  { color: #f85149; }
    .warn  { color: #e3b341; }
    .stat-label { font-size: 12px; color: #7d8590; margin-bottom: 6px; }
    .stat-value { font-size: 26px; font-weight: 700; color: #e6edf3; line-height: 1; }
  `]
})
export class StatCardComponent {
  @Input() label = '';
  @Input() value: string | number = '';
  @Input() delta = '';
  @Input() iconBg = '#1a3a6e';

  get deltaClass(): string {
    if (!this.delta) return '';
    if (this.delta.startsWith('+')) return 'up';
    if (this.delta.startsWith('-')) return 'down';
    return 'warn';
  }
}
