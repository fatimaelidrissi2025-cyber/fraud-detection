import { Routes } from '@angular/router';
import {HistoryComponent} from "./history/history.component";
import { StatisticsComponent } from './statistics/statistics.component';

export const routes: Routes = [

  { path: '', redirectTo: 'login', pathMatch: 'full' },

  {
    path: 'login',
    loadComponent: () =>
        import('./login/login.component').then(m => m.LoginComponent)
  },

  {
    path: 'register',
    loadComponent: () =>
        import('./register/register.component').then(m => m.RegisterComponent)
  },

  {
    path: 'dashboard',
    loadComponent: () =>
        import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
  },

  {
    path: 'transactions',
    loadComponent: () =>
        import('./transactions/transactions.component').then(m => m.TransactionsComponent)
  },

  {
    path: 'history',
    component: HistoryComponent
  },

  {
    path: 'statistics',
    component: StatisticsComponent
  },

  {
    path: 'admin',
    loadComponent: () =>
        import('./admin/admin.component').then(m => m.AdminComponent)
  },

  { path: '**', redirectTo: 'login' }
];