import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../shared/services/api.service';
import { Alert } from '../shared/models/models';

@Component({
  selector: 'app-alerts',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">

      <!-- Summary Row -->
      <div class="summary-row">
        <div class="sum-card">
          <div class="sum-value critical">{{ countBy('CRITICAL') }}</div>
          <div class="sum-label">Critiques</div>
        </div>
        <div class="sum-card">
          <div class="sum-value high">{{ countBy('HIGH') }}</div>
          <div class="sum-label">Élevées</div>
        </div>
        <div class="sum-card">
          <div class="sum-value medium">{{ countBy('MEDIUM') }}</div>
          <div class="sum-label">Moyennes</div>
        </div>
        <div class="sum-card">
          <div class="sum-value open">{{ countByStatus('OPEN') }}</div>
          <div class="sum-label">Ouvertes</div>
        </div>
        <div class="sum-card">
          <div class="sum-value resolved">{{ countByStatus('RESOLVED') }}</div>
          <div class="sum-label">Résolues</div>
        </div>
      </div>

      <!-- Filter Tabs -->
      <div class="tabs">
        <button [class.active]="filter === 'all'"       (click)="setFilter('all')">Toutes ({{ alerts.length }})</button>
        <button [class.active]="filter === 'OPEN'"      (click)="setFilter('OPEN')">Ouvertes ({{ countByStatus('OPEN') }})</button>
        <button [class.active]="filter === 'IN_REVIEW'" (click)="setFilter('IN_REVIEW')">En cours</button>
        <button [class.active]="filter === 'RESOLVED'"  (click)="setFilter('RESOLVED')">Résolues</button>
      </div>

      <!-- Alerts List -->
      <div class="alerts-list">
        <div class="alert-item" *ngFor="let a of filteredAlerts" [ngClass]="a.severity.toLowerCase()">
          <div class="alert-left">
            <span class="sev-badge" [ngClass]="a.severity.toLowerCase()">{{ a.severity }}</span>
            <div class="alert-body">
              <div class="alert-title">{{ a.title }}</div>
              <div class="alert-desc">{{ a.description }}</div>
              <div class="alert-meta">
                <span>{{ a.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
                <span *ngIf="a.transactionId">· Transaction #{{ a.transactionId }}</span>
              </div>
            </div>
          </div>
          <div class="alert-right">
            <span class="status-pill" [ngClass]="a.status.toLowerCase().replace('_', '-')">
              {{ statusLabel(a.status) }}
            </span>
            <div class="actions" *ngIf="a.status === 'OPEN' || a.status === 'IN_REVIEW'">
              <button class="btn-resolve" (click)="resolve(a.id)">✓ Résoudre</button>
              <button class="btn-dismiss" (click)="dismiss(a.id)">✕ Ignorer</button>
            </div>
          </div>
        </div>

        <div class="empty" *ngIf="filteredAlerts.length === 0">
          Aucune alerte dans cette catégorie.
        </div>
      </div>

    </div>
  `,
  styles: [`
    .page { display: flex; flex-direction: column; gap: 16px; }

    /* Summary */
    .summary-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; }
    .sum-card { background: #0d1f2d; border: 1px solid #1e2d3d; border-radius: 10px; padding: 14px; text-align: center; }
    .sum-value { font-size: 28px; font-weight: 700; line-height: 1; margin-bottom: 4px; }
    .sum-label { font-size: 11px; color: #7d8590; }
    .sum-value.critical { color: #f85149; }
    .sum-value.high     { color: #e3b341; }
    .sum-value.medium   { color: #58a6ff; }
    .sum-value.open     { color: #e6edf3; }
    .sum-value.resolved { color: #3fb950; }

    /* Tabs */
    .tabs { display: flex; gap: 6px; }
    .tabs button { background: #0d1f2d; border: 1px solid #1e2d3d; border-radius: 8px; color: #7d8590; padding: 7px 14px; font-size: 12px; cursor: pointer; transition: all .15s; }
    .tabs button:hover  { background: #1e2d3d; color: #e6edf3; }
    .tabs button.active { background: #1e3a5f; border-color: #1a6ed8; color: #58a6ff; }

    /* Alert Items */
    .alerts-list { display: flex; flex-direction: column; gap: 10px; }
    .alert-item {
      background: #0d1f2d; border: 1px solid #1e2d3d; border-radius: 10px;
      padding: 14px 16px; display: flex; justify-content: space-between; align-items: flex-start;
      border-left: 3px solid #1e2d3d; transition: border-color .15s;
    }
    .alert-item.critical { border-left-color: #f85149; }
    .alert-item.high     { border-left-color: #e3b341; }
    .alert-item.medium   { border-left-color: #58a6ff; }
    .alert-item.low      { border-left-color: #7d8590; }

    .alert-left { display: flex; align-items: flex-start; gap: 12px; flex: 1; }
    .alert-body { flex: 1; }
    .alert-title { font-size: 13px; font-weight: 600; color: #e6edf3; margin-bottom: 4px; }
    .alert-desc  { font-size: 12px; color: #7d8590; margin-bottom: 6px; line-height: 1.5; }
    .alert-meta  { font-size: 11px; color: #484f58; display: flex; gap: 8px; }

    .alert-right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; flex-shrink: 0; margin-left: 12px; }

    .sev-badge { padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 700; flex-shrink: 0; }
    .sev-badge.critical { background: #3d1a1a; color: #f85149; }
    .sev-badge.high     { background: #3d2800; color: #e3b341; }
    .sev-badge.medium   { background: #1a2a3d; color: #58a6ff; }
    .sev-badge.low      { background: #1e2d3d; color: #7d8590; }

    .status-pill { padding: 2px 10px; border-radius: 10px; font-size: 11px; font-weight: 600; }
    .status-pill.open      { background: #3d1a1a; color: #f85149; }
    .status-pill.in-review { background: #3d2800; color: #e3b341; }
    .status-pill.resolved  { background: #0e3d1e; color: #3fb950; }
    .status-pill.dismissed { background: #1e2d3d; color: #7d8590; }

    .actions { display: flex; gap: 6px; }
    .btn-resolve, .btn-dismiss {
      padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer; border: none; transition: opacity .15s;
    }
    .btn-resolve { background: #0e3d1e; color: #3fb950; }
    .btn-dismiss { background: #1e2d3d; color: #7d8590; }
    .btn-resolve:hover { opacity: 0.8; }
    .btn-dismiss:hover { opacity: 0.8; }

    .empty { text-align: center; padding: 40px; color: #7d8590; font-size: 13px; background: #0d1f2d; border-radius: 10px; border: 1px solid #1e2d3d; }
  `]
})
export class AlertsComponent implements OnInit {

  alerts: Alert[] = [];
  filter: string = 'all';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getAlerts().subscribe(a => this.alerts = a);
  }

  setFilter(f: string): void {
    this.filter = f;
  }

  get filteredAlerts(): Alert[] {
    if (this.filter === 'all') return this.alerts;
    return this.alerts.filter(a => a.status === this.filter);
  }

  countBy(severity: string): number {
    return this.alerts.filter(a => a.severity === severity).length;
  }

  countByStatus(status: string): number {
    return this.alerts.filter(a => a.status === status).length;
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      OPEN: 'Ouvert', IN_REVIEW: 'En cours', RESOLVED: 'Résolu', DISMISSED: 'Ignoré'
    };
    return map[status] ?? status;
  }

  resolve(id: number): void {
    this.api.resolveAlert(id).subscribe(() => this.load());
  }

  dismiss(id: number): void {
    this.api.dismissAlert(id).subscribe(() => this.load());
  }
}
