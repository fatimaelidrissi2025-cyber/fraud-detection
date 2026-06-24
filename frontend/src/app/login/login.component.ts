import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../shared/services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrls: ['./login.component.css'],
  template: `
    <div class="container d-flex justify-content-center align-items-center vh-100">

      <div class="glass-card">

        <h3 class="title"> FraudGuard</h3>

        <label>Email</label>
        <input [(ngModel)]="email" placeholder="Enter email">

        <label>Password</label>
        <input type="password"
               [(ngModel)]="password"
               placeholder="Enter password">

        <button class="btn-glow" (click)="login()">
          Sign In
        </button>

       

      </div>

    </div>
  `
})
export class LoginComponent {

  email = '';
  password = '';

  constructor(
      private router: Router,
      private api: ApiService
  ) {}

  login() {

    this.api.login(this.email, this.password).subscribe({

      next: (user: any) => {

        console.log("LOGIN OK", user);

        localStorage.setItem('user', JSON.stringify(user));

        // 🔥 REDIRECT
        this.router.navigate(['/dashboard']);
      },

      error: (err) => {

        console.error(err);

        alert("Login failed");
      }
    });
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }
}