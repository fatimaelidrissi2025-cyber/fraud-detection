import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import { ApiService } from '../shared/services/api.service';
//import CrosshairPlugin from 'chartjs-plugin-crosshair';
import { Chart } from 'chart.js';

//Chart.register(CrosshairPlugin);

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [CommonModule, NgChartsModule],
  templateUrl: './statistics.component.html',
  styleUrls: ['./statistics.component.css']
})
export class StatisticsComponent implements OnInit {

  transactions: any[] = [];
  preventedAmount = 0;
  falsePositiveRate = 0;
  totalTransactions = 0;
  totalFraud = 0;
  totalNormal = 0;
  fraudRate = 0;

  reviewUnder = 0;
  reviewFraud = 0;
  reviewFalse = 0;

  topAccounts: any[] = [];

  // 🔥 FRAUD CHART
  fraudChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: ['Normal', 'Fraud'],
    datasets: [{
      data: [0, 0],
      backgroundColor: ['#00ff99', '#ff4d4f']
    }]
  };

  fraudChartType: 'doughnut' = 'doughnut';
  // 🔥 REVIEW CHART
  reviewChartData: ChartConfiguration<'pie'>['data'] = {
    labels: ['Under Review', 'Confirmed Fraud', 'False Positive'],
    datasets: [{
      data: [0, 0, 0],
      backgroundColor: ['#f1c40f', '#ff4d4f', '#00ff99']
    }]
  };
  fraudCategoryChartData: ChartConfiguration<'bar'>['data'] = {

    labels: [],

    datasets: [

      {
        label: 'count',

        data: [],

        backgroundColor: '#8b5cf6',

        borderRadius: 10,

        borderSkipped: false
      }
    ]
  };
  fraudCategoryChartType: 'bar' = 'bar';
  reviewChartType: 'pie' = 'pie';
  // 🔥 LINE CHART
  lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        label: 'Rate',
        data: [],
        borderColor: '#00ff99',
        backgroundColor: 'rgba(0,255,153,0.20)',
        yAxisID: 'y',

        tension: 0.4,

        fill: true, // ✅ remplir sous la courbe

        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBorderWidth: 2
      },
      {
        label: 'Volume',
        data: [],
        borderColor: '#3b82f6',

        backgroundColor: 'rgba(59,130,246,0.25)',

        yAxisID: 'y1',

        tension: 0.4,

        fill: true,

        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBorderWidth: 2
      }
    ]
  };
  fraudCategoryOptions: any = {

    responsive: true,

    maintainAspectRatio: false,

    plugins: {

      legend: {

        labels: {

          color: '#8b5cf6',

          font: {
            size: 16
          }
        }
      }
    },

    scales: {

      x: {

        ticks: {

          color: '#9ca3af',

          font: {
            size: 14
          }
        },

        grid: {
          color: 'rgba(255,255,255,0.05)'
        }
      },

      y: {

        ticks: {
          color: '#9ca3af'
        },

        grid: {
          color: 'rgba(255,255,255,0.05)'
        }
      }
    }
  };
  lineChartType: 'line' = 'line';// 🔥 AJOUTE ÇA ICI
  chartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,

    interaction: {
      mode: 'index',
      intersect: false
    },

    plugins: {
      legend: {
        labels: {
          color: '#ffffff'
        }
      },

      tooltip: {
        enabled: true,

        backgroundColor: '#0b1220',
        borderColor: '#58a6ff',
        borderWidth: 1,

        titleColor: '#ffffff',
        bodyColor: '#ffffff',

        callbacks: {

          title: (items: any) => {
            return `Time: ${items[0].label}`;
          },

          label: (context: any) => {

            if (context.dataset.label === 'Rate') {
              return `Rate : ${context.parsed.y.toFixed(2)}%`;
            }

            return `Volume : ${context.parsed.y}`;
          }
        }
      }
    },

    scales: {
      y: {
        position: 'left',
        min: 0,
        max: 100,

        ticks: {
          color: '#00ff99'
        },

        grid: {
          color: 'rgba(255,255,255,0.05)'
        }
      },

      y1: {
        position: 'right',

        ticks: {
          color: '#58a6ff'
        },

        grid: {
          drawOnChartArea: false
        }
      },

      x: {
        ticks: {
          color: '#9ca3af'
        },

        grid: {
          color: 'rgba(255,255,255,0.05)'
        }
      }
    }
  };

  constructor(private api: ApiService) {
  }

  ngOnInit(): void {

    this.api.getAllTransactions().subscribe((data: any[]) => {
      this.transactions = data;

      this.calculateStatistics();
    });
    this.loadFraudCategoryChart();
  }

  loadFraudCategoryChart() {

    this.api.getFraudByCategory()
        .subscribe((data: any[]) => {

          const labels = data.map(item => item[0]);

          const values = data.map(item => item[1]);

          this.fraudCategoryChartData.labels = labels;

          this.fraudCategoryChartData.datasets[0].data = values;
        });
  }

  calculateStatistics() {

    this.totalTransactions = this.transactions.length;

    const hourlyMap: any = {};
    const fraudMap: any = {};
    const accountFraudMap: any = {};

    this.transactions.forEach(t => {

      // 🔥 fraud normal
      if (t.mlPrediction === 1) {
        this.totalFraud++;

        // top fraud accounts
        if (!accountFraudMap[t.accountIdentifier]) {
          accountFraudMap[t.accountIdentifier] = 0;
        }

        accountFraudMap[t.accountIdentifier]++;
      } else {
        this.totalNormal++;
      }

      // 🔥 review status
      if (t.review_status === 'UNDER_REVIEW') {
        this.reviewUnder++;
      }

      if (t.review_status === 'FRAUD') {
        this.reviewFraud++;
      }

      if (t.review_status === 'FALSE_POSITIVE') {
        this.reviewFalse++;
      }

      // 🔥 hourly
      const hour =
          new Date(t.createdAt)
              .getHours()
              .toString()
              .padStart(2, '0') + ':00';

      if (!hourlyMap[hour]) {
        hourlyMap[hour] = 0;
      }

      hourlyMap[hour]++;
      if (!fraudMap[hour]) {
        fraudMap[hour] = {
          total: 0,
          fraud: 0
        };
      }

      fraudMap[hour].total++;

      if (t.mlPrediction === 1) {
        fraudMap[hour].fraud++;
      }
    });

    // 🔥 fraud %
    this.fraudRate =
        (this.totalFraud / this.totalTransactions) * 100;

    // 🔥 charts
    this.fraudChartData.datasets[0].data = [
      this.totalNormal,
      this.totalFraud
    ];

    this.reviewChartData.datasets[0].data = [
      this.reviewUnder,
      this.reviewFraud,
      this.reviewFalse
    ];

    // 🔥 line chart
    const hours = Object.keys(hourlyMap);
    const detectionRates: number[] = [];
    const volumes: number[] = [];

    hours.forEach(hour => {

      volumes.push(hourlyMap[hour]);

      const stats = fraudMap[hour];

      const rate =
          stats.total > 0
              ? ((stats.total - stats.fraud) / stats.total) * 100
              : 0;

      detectionRates.push(rate);
    });

    this.lineChartData.labels = hours;

    this.lineChartData.datasets[0].data = detectionRates;

    this.lineChartData.datasets[1].data = volumes;

    // 🔥 top accounts
    this.topAccounts =
        Object.entries(accountFraudMap)
            .map(([account, count]) => ({
              account,
              count
            }))
            .sort((a: any, b: any) => b.count - a.count)
            .slice(0, 5);

// 🔥 AMOUNT PREVENTED
    this.preventedAmount = this.transactions
        .filter(t => t.mlPrediction === 1)
        .reduce((sum, t) => sum + t.amount, 0);

// 🔥 FALSE POSITIVE RATE
    if (this.totalTransactions > 0) {
      this.falsePositiveRate =
          (this.reviewFalse / this.totalTransactions) * 100;
    }
  }

  reviewChartOptions: any = {

    responsive: true,

    maintainAspectRatio: false,

    plugins: {

      legend: {

        labels: {

          color: '#9ca3af',

          font: {
            size: 14
          }
        }
      }
    }
  };
}