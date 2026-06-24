import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  ApiResponse, DashboardStats, VolumeResponse, StatusDistribution,
  Transaction, TransactionRequest, FraudAnalysisResult, Alert
}
from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {

  private readonly BASE = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getRecentTransactions(){
    return this.http.get<any[]>('http://localhost:8080/api/transactions/recent');
  }

  getTotalTransactions(){
    return this.http.get<number>('http://localhost:8080/api/transactions/count');
  }
  updateTransactionAction(id: number, action: string) {
    return this.http.put(`http://localhost:8080/api/transactions/${id}/action?action=${action}`, {});
  }
  getFraudTransactions(){
    return this.http.get<any[]>('http://localhost:8080/api/transactions/fraud');
  }
  login(email: string, password: string) {
    return this.http.post('http://localhost:8080/api/auth/login', {
      email,
      password
    });
  }
  register(user: any) {
    return this.http.post(
        'http://localhost:8080/api/auth/register',
        user
    );
  }
  updateReviewStatus(id: number, status: string) {

    return this.http.put(
        `http://localhost:8080/api/transactions/${id}/review-status`,
        status
    );
  }

  getAllTransactions() {
    return this.http.get<any[]>(
        'http://localhost:8080/api/transactions'
    );
  }
  getUsers() {
    return this.http.get(
        'http://localhost:8080/api/auth/users'
    );
  }

  registerAdmin(user: any) {
    return this.http.post(
        'http://localhost:8080/api/auth/register-admin',
        user
    );
  }

  disableUser(id: number) {
    return this.http.put(
        `http://localhost:8080/api/auth/users/${id}/disable`,
        {}
    );
  }

  enableUser(id: number) {
    return this.http.put(
        `http://localhost:8080/api/auth/users/${id}/enable`,
        {}
    );
  }

  deleteUser(id: number) {
    return this.http.delete(
        `http://localhost:8080/api/auth/users/${id}`
    );
  }
  getFraudByCategory() {
    return this.http.get<any[]>(
        'http://localhost:8080/api/transactions/fraud-category'
    );
  }
  getTransactionsPaginated(
      page: number,
      size: number,
      search: string
  ) {

    return this.http.get<any>(
        `${this.BASE}/transactions/paginated?page=${page}&size=${size}&search=${search}`
    );
  }
  getFraudHistory(page: number, size: number) {

    return this.http.get<any>(
        `${this.BASE}/transactions/history?page=${page}&size=${size}`
    );
  }

}
