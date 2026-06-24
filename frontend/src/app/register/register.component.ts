import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../shared/services/api.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrls: ['./register.component.css'],
  template: `
    <div class="container d-flex justify-content-center align-items-center vh-100">

      <div class="glass-card">

        <h3 class="title">📝 Create Account</h3>

      <label>email</label>
        <input [(ngModel)]="email" placeholder="Enter username">

        <label>Password</label>
        <input type="password" [(ngModel)]="password" placeholder="Enter password">

        <!-- 🔥 ROLE -->
        <label>Role</label>

        <select [(ngModel)]="role">

          <option value="OPERATOR">
            Operator
          </option>

          <option value="ADMIN">
            Admin
          </option>

        </select>

        <button class="btn-glow" (click)="register()">
          Créer un compte
        </button>

        <div class="link">
          Déjà un compte ?
          <span (click)="goToLogin()">Login</span>
        </div>

      </div>

    </div>
  `
})
export class RegisterComponent {

  email = '';
  password = '';

  // 🔥 AJOUT
  role = 'OPERATOR';

  constructor(
      private router: Router,
      private api: ApiService
  ) {}

  register() {

    const user = {
      email: this.email,
      password: this.password,
      role: this.role
    };

    this.api.register(user).subscribe(() => {

      alert("Compte créé !");

      this.router.navigate(['/login']);
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}