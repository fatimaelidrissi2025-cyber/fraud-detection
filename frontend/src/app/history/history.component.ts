import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../shared/services/api.service';
import {NavigationEnd, Router} from "@angular/router";
import {filter} from "rxjs";

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.css']
})
export class HistoryComponent implements OnInit {

  transactions: any[] = [];

  confirmedFraud = 0;
  falsePositives = 0;
  underReview = 0;

  currentPage = 0;

  pageSize = 10;

  totalPages = 0;

  constructor(private api: ApiService,  private router: Router
  ) {}

  ngOnInit(): void {

    this.loadHistory();
    this.router.events
        .pipe(filter(event => event instanceof NavigationEnd))
        .subscribe(() => {

          this.loadHistory();
        });
  }

  loadHistory() {

    this.api
        .getFraudHistory(
            this.currentPage,
            this.pageSize
        )
        .subscribe(res => {

          this.transactions = res.content;

          this.totalPages = res.totalPages;

          this.calculateStats();
        });
  }

  calculateStats() {

    this.confirmedFraud =
        this.transactions.filter(
            t => t.review_status === 'FRAUD'
        ).length;

    this.falsePositives =
        this.transactions.filter(
            t => t.review_status === 'FALSE_POSITIVE'
        ).length;

    this.underReview =
        this.transactions.filter(
            t => t.review_status === 'UNDER_REVIEW'
        ).length;
  }

  nextPage() {

    if (this.currentPage < this.totalPages - 1) {

      this.currentPage++;

      this.loadHistory();
    }
  }

  prevPage() {

    if (this.currentPage > 0) {

      this.currentPage--;

      this.loadHistory();
    }
  }
  getRiskLabel(score: number): string {

    const percent = score * 100;

    if (percent < 1) {
      return 'Low Risk';
    }

    if (percent < 10) {
      return 'Medium Risk';
    }

    return 'High Risk';
  }

  getRiskClass(score: number): string {

    const percent = score * 100;

    if (percent < 0.0005) {
      return 'risk-low';
    }

    if (percent < 0.005) {
      return 'risk-medium';
    }

    return 'risk-high';
  }
  getFraudTitle(t: any): string {

    switch (t.status) {

      case 'INCORRECT PIN':
        return 'Card Authentication Fraud';

      case 'EXCEEDS WITHDRAWAL LIMIT':
        return 'ATM Withdrawal Fraud';

      case 'UNKNOWN CARD':
        return 'Card Not Present Fraud';

      case 'SYSTEM FAULT':
        return 'System Manipulation Fraud';

      case 'NO SUFFICIENT FUNDS':
        return 'Account Abuse Detection';

      case 'REVERSED':
        return 'Reversed Transaction Fraud';

      default:
        return 'Suspicious Transaction';
    }
  }
}