import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../shared/services/api.service';

interface TransactionDto {
    accountIdentifier: number;
    id: number;
    amount: number;
    review_status: string;
    createdAt: string;
    mlPrediction: number; // 🔥 ajouter ça

}

@Component({
    selector: 'app-transactions',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './transactions.component.html',
    styleUrls: ['./transactions.component.css']
})
export class TransactionsComponent implements OnInit {
    mlfilter: 'all' | 'fraud' | 'normal' = 'all';

    reviewFilter:
        'all'
        | 'fraud'
        | 'normal'
        | 'underreview' = 'all';
    transactions: TransactionDto[] = [];
    searchText: string = '';

    constructor(private api: ApiService) {}

    ngOnInit(): void {
        this.load();
    }

    page = 0;

    size = 20;

    load(): void {

        this.api
            .getTransactionsPaginated(
                this.page,
                this.size,
                this.searchText
            )
            .subscribe(res => {

                this.transactions = res.content;
            });
    }
    // 🔥 quand on change le select
    onStatusChange(t: TransactionDto, newAction: string) {

        this.api.updateTransactionAction(t.id, newAction).subscribe(() => {
            t.review_status = newAction; // mise à jour UI
        });

    }
    onSearch() {

        this.page = 0;

        this.load();
    }
    trackById(index: number, item: any) {
        return item.id;
    }
    nextPage() {

        this.page++;

        this.load();
    }

    previousPage() {

        if (this.page > 0) {

            this.page--;

            this.load();
        }
    }
    onReviewStatusChange(
        t: TransactionDto,
        newStatus: string
    ) {

        this.api
            .updateReviewStatus(t.id, newStatus)
            .subscribe(() => {

                t.review_status = newStatus;

            });
    }

    filterFraud(): void {
        this.api.getFraudTransactions().subscribe(data => {
            this.transactions = data;
        });
    }



    setFilter(f: 'all' | 'fraud' | 'normal') {
        this.mlfilter = f;
    }

    filteredTransactions() {

        return this.transactions.filter(t => {

            // 🔍 SEARCH
            const matchSearch =
                !this.searchText ||
                t.accountIdentifier
                    .toString()
                    .includes(this.searchText);

            // 🤖 ML FILTER
            let matchMl = true;

            if (this.mlfilter === 'fraud') {

                matchMl = t.mlPrediction === 1;

            } else if (this.mlfilter === 'normal') {

                matchMl = t.mlPrediction === 0;
            }

            // 🛡 REVIEW FILTER
            let matchReview = true;

            if (this.reviewFilter === 'fraud') {

                matchReview =
                    t.review_status === 'FRAUD';

            } else if (this.reviewFilter === 'underreview') {

                matchReview =
                    t.review_status === 'UNDER_REVIEW';

            } else if (this.reviewFilter === 'normal') {

                matchReview =
                    t.review_status === 'FALSE_POSITIVE';
            }

            return (
                matchSearch &&
                matchMl &&
                matchReview
            );
        });
    }
}