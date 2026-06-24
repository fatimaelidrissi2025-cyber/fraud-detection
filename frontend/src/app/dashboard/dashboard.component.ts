import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../shared/services/api.service';
import { Router } from '@angular/router';
import { NgChartsModule } from 'ng2-charts';
import {ChartConfiguration, ChartType} from 'chart.js';
// @ts-ignore
import SockJS from 'sockjs-client';
// @ts-ignore
import { Client } from '@stomp/stompjs';
import {FormsModule} from "@angular/forms";

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    NgChartsModule,
    FormsModule
  ],  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  totalFraud = 0;
  totalNormal = 0;
  totalTransactions = 0;
  recentTransactions: any[] = [];
  selectedPeriod = '24h';
  // 🔥 CONTROLE LIVE
  isLive = true;
  // 🔥 GLOBAL COUNTERS

  fraudPercentage = 0;
  hourlyFraud: { [key: string]: number } = {};
  hourlyNormal: { [key: string]: number } = {};
//line charte
  lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        label: 'Transaction Volume',
        data: [],
        borderColor: '#ff4d4f',
        backgroundColor: 'rgba(255,77,79,0.2)',
        tension: 0.4,
        fill: false
      }
    ]
  };

  lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,


    interaction: {
      mode: 'index',
      intersect: false
    },

    animation: {
      duration: 800
    },


    plugins: {

      legend: {
        labels: {
          color: 'white'
        }
      },

      tooltip: {

        callbacks: {

          label: (context) => {

            const hour =
                context.label as string;

            const normal =
                this.hourlyNormal[hour] || 0;

            const fraud =
                this.hourlyFraud[hour] || 0;

            const total =
                normal + fraud;

            return [
              'Total: ' + total,
              'Normal: ' + normal,
              'Fraud: ' + fraud
            ];
          }
        }
      }
    },

    scales: {

      x: {
        ticks: {
          color: 'white'
        }
      },

      y: {

        beginAtZero: true,

        ticks: {

          color: 'white',

          precision: 0,

          stepSize: 1
        }
      }
    }
  };



  constructor(private api: ApiService, private router: Router) {}

  ngOnInit(): void {

    // 🔥 TOTAL
    this.api.getTotalTransactions().subscribe(count => {
      this.totalTransactions = count;
    });

    // 🔥 LOAD ALL TRANSACTIONS
    this.api.getRecentTransactions().subscribe(data => {

      this.recentTransactions = data;

      data.forEach(tx => {

        if (tx.mlPrediction == 1) {
          this.totalFraud++;
        } else {
          this.totalNormal++;
        }

        this.updateHourlyStats(tx);
      });

      this.updateCharts();
    });

    this.connectWebSocket();
  }
  toggleLive() {

    this.isLive = !this.isLive;

  }
  updateCharts() {

    const labels: string[] = [];

    const fraudData: number[] = [];

    const normalData: number[] = [];

    const now = new Date();

    let totalPoints = 24;

    // 🔥 période sélectionnée
    if (this.selectedPeriod === '1h') {
      totalPoints = 1;
    }

    if (this.selectedPeriod === '24h') {
      totalPoints = 24;
    }

    if (this.selectedPeriod === 'week') {
      totalPoints = 7;
    }

    if (this.selectedPeriod === 'month') {
      totalPoints = 30;
    }

    for (let i = totalPoints - 1; i >= 0; i--) {

      const date = new Date();

      // 🔥 HEURES
      if (
          this.selectedPeriod === '1h' ||
          this.selectedPeriod === '24h'
      ) {

        date.setHours(now.getHours() - i);

        const label =
            date.getHours()
                .toString()
                .padStart(2, '0') + ':00';

        labels.push(label);

        fraudData.push(
            this.hourlyFraud[label] || 0
        );

        normalData.push(
            this.hourlyNormal[label] || 0
        );
      }

      // 🔥 DAYS
      else {

        date.setDate(now.getDate() - i);

        const label =
            date.toLocaleDateString(
                'en-US',
                {
                  month: 'short',
                  day: 'numeric'
                }
            );

        labels.push(label);

        // fake example
        fraudData.push(
            Math.floor(Math.random() * 10)
        );

        normalData.push(
            Math.floor(Math.random() * 40)
        );
      }
    }

    this.lineChartData = {

      labels,

      datasets: [

        {
          label: 'Normal Transactions',

          data: normalData,

          borderColor: '#00ff99',

          backgroundColor:
              'rgba(0,255,153,0.15)',

          tension: 0.4,

          fill: true,

          pointRadius: 4
        },

        {
          label: 'Fraud Transactions',

          data: fraudData,

          borderColor: '#ff4d4f',

          backgroundColor:
              'rgba(255,77,79,0.15)',

          tension: 0.4,

          fill: true,

          pointRadius: 4
        }
      ]
    };
  }
  updateHourlyStats(tx: any) {

    const hour =
        new Date(tx.createdAt)
            .getHours()
            .toString()
            .padStart(2, '0') + ':00';
    if (!this.hourlyFraud[hour]) {
      this.hourlyFraud[hour] = 0;
    }

    if (!this.hourlyNormal[hour]) {
      this.hourlyNormal[hour] = 0;
    }

    if (tx.mlPrediction == 1) {
      this.hourlyFraud[hour]++;
    } else {
      this.hourlyNormal[hour]++;
    }
  }
  calculateFraudRate() {

    if (this.totalTransactions === 0) {

      this.fraudPercentage = 0;

      return;
    }

    this.fraudPercentage =
        (this.totalFraud / this.totalTransactions) * 100;
  }
  // 🔥 WEBSOCKET REAL TIME
  lineChartType: ChartType = 'line';

  connectWebSocket() {

    const socket = new SockJS('http://localhost:8080/ws');

    const stompClient = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000
    });

    stompClient.onConnect = () => {

      console.log("✅ WebSocket CONNECTÉ");

      stompClient.subscribe('/topic/transactions', (message) => {

        const newTx = JSON.parse(message.body);

        this.recentTransactions.unshift(newTx);
        // ⛔ stop update si pause
        if (!this.isLive) {
          return;
        }
        // 🔥 update counters
        if (newTx.mlPrediction == 1) {
          this.totalFraud++;
        } else {
          this.totalNormal++;
        }
        this.updateHourlyStats(newTx);

        this.totalTransactions++;
        this.calculateFraudRate();
        this.updateCharts();
        this.calculateFraudRate();
      });
    };

    stompClient.activate();
  }

  goToTransactions() {
    this.router.navigate(['/transactions']);
  }
}