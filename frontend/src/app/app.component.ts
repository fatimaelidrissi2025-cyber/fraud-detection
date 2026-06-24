import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
    template: `

        <!-- 🔐 LOGIN / REGISTER -->
        <div *ngIf="isAuthPage; else appLayout">
            <router-outlet></router-outlet>
        </div>

        <!-- 🧠 APP NORMALE -->
        <ng-template #appLayout>

            <div class="app-shell">

                <!-- Sidebar -->
                <aside class="sidebar">
                    <div class="logo-area">

                        <div class="logo-box">
                            <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="28"
                                    height="28"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2.2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round">

                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                            </svg>
                        </div>

                        <div class="logo-text">
                            <div class="logo-name">FraudGuard</div>
                            <div class="logo-sub">
                                Detection Platform
                            </div>
                        </div>

                    </div>

                    <nav class="nav">

                        <!-- HAUT -->
                        <div>
                            <a class="nav-item"
                               routerLink="/dashboard"
                               routerLinkActive="active">
                                <i class="fa-solid fa-chart-line"></i>

                                Dashboard
                            </a>
                        </div>

                        <!-- BAS -->
                        <div class="nav-bottom">

                            <a class="nav-item"
                               routerLink="/transactions"
                               routerLinkActive="active">
                                <i class="fa-solid fa-money-bill-transfer"></i>
                                Transactions
                            </a>


                        </div>
                        <div>
                            <a class="nav-item"
                               routerLink="/history"
                               routerLinkActive="active">
                                <i class="fa-solid fa-clock-rotate-left"></i>
                                History
                            </a>
                        </div>

                        <div>

                        <a class="nav-item"
                           routerLink="/statistics"
                           routerLinkActive="active">
                            <i class="fa-solid fa-chart-pie"></i>
                            Statistics
                        </a>
                        </div>

                        <!-- 🔥 ADMIN -->
                        <div *ngIf="isAdmin">

                            <a class="nav-item"
                               routerLink="/admin"
                               routerLinkActive="active">
                                <i class="fa-solid fa-user-shield"></i>
                                Admin Panel
                            </a>

                        </div>
                    </nav>
                    <!-- 🔴 LOGOUT -->
                    <div class="logout-section">

                        <button class="logout-btn"
                                (click)="logout()">

                            <i class="fa-solid fa-right-from-bracket"></i>

                            Logout

                        </button>

                    </div>
                </aside>

                <!-- Main -->
                <div class="main-area">

                    <header class="topbar">
                        <h1>{{ currentPage }}</h1>
                    </header>

                    <main class="content">
                        <router-outlet></router-outlet>
                    </main>

                </div>

            </div>

        </ng-template>
    `,
    styles: [`
        .app-shell {
            display: flex;
            height: 100vh;
            background: #070b14;
            color: white;
            font-family: Arial, sans-serif;
        }

        /* SIDEBAR */

        .sidebar {
            width: 250px;
            background: linear-gradient(
                    180deg,
                    #081221,
                    #091a33
            );

            border-right: 1px solid #1b2c45;

            padding: 20px;
            display: flex;
            flex-direction: column;
            
        }

        /* LOGO AREA */

        .logo-area {
            display: flex;
            align-items: center;
            gap: 14px;

            padding-bottom: 28px;
            margin-bottom: 30px;

            border-bottom: 1px solid rgba(255,255,255,0.05);
        }

        /* LOGO BOX */

        .logo-box {

            width: 58px;
            height: 58px;

            border-radius: 18px;

            background: linear-gradient(
                    135deg,
                    #6C63FF,
                    #7B61FF
            );

            display: flex;
            align-items: center;
            justify-content: center;

            color: white;

            box-shadow:
                    0 10px 25px rgba(108,99,255,0.35),
                    inset 0 1px 1px rgba(255,255,255,0.15);

            transition: 0.3s;
        }

        .logo-box:hover {
            transform: translateY(-2px) scale(1.03);
        }

        /* TEXT */

        .logo-text {
            display: flex;
            flex-direction: column;
        }

        .logo-name {

            font-size: 28px;

            font-weight: 700;

            letter-spacing: -0.5px;

            color: white;
        }

        .logo-sub {

            margin-top: 2px;

            font-size: 13px;

            color: #8b98b1;

            letter-spacing: 0.5px;
        }

        /* MENU */

        .nav {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .nav-item {
            padding: 14px 18px;

            border-radius: 14px;

            text-decoration: none;

            color: #aab4c3;

            font-size: 16px;

            transition: 0.3s;
        }

        .nav-item:hover {
            background: #12233d;
            color: white;
        }

        .nav-item.active {
            background: #1b2f4d;
            color: white;
        }

        /* MAIN */

        .main-area {
            flex: 1;
            display: flex;
            flex-direction: column;
        }

        .topbar {
            padding: 20px 30px;

            background: #081221;

            border-bottom: 1px solid #1b2c45;
        }

        .content {
            padding: 25px;
            overflow-y: auto;
        }

        .nav-item {
            display: flex;
            align-items: center;
            gap: 12px;
        }
  `]
})
export class AppComponent {
    isAdmin = false;
    currentPage: string = 'Dashboard';
    isAuthPage: boolean = false;
    constructor(private router: Router) {

        this.router.events.subscribe(event => {

            if (event instanceof NavigationEnd) {

                const path = event.urlAfterRedirects;

                // 🔥 LOGIN / REGISTER
                this.isAuthPage =
                    path === '/login' ||
                    path === '/register';

                // 🔥 GET USER
                const user =
                    JSON.parse(localStorage.getItem('user') || '{}');

                // 🔥 ADMIN CHECK
                this.isAdmin = user.role === 'ADMIN';

                console.log("USER =", user);
                console.log("IS ADMIN =", this.isAdmin);

                // 🔐 NOT LOGGED
                if (!user.email && !this.isAuthPage) {
                    this.router.navigate(['/login']);
                    return;
                }

                // 🔥 PAGE TITLE
                if (path.includes('transactions')) {
                    this.currentPage = 'Transactions';
                }
                else if (path.includes('dashboard')) {
                    this.currentPage = 'Dashboard';
                }
                else if (path.includes('history')) {
                    this.currentPage = 'History';
                }
                else if (path.includes('statistics')) {
                    this.currentPage = 'Statistics';
                }
                else if (path.includes('admin')) {
                    this.currentPage = 'Admin Panel';
                }
            }
        });

    }logout() {

        // supprimer user
        localStorage.removeItem('user');

        // redirection login
        this.router.navigate(['/login']);
    }
}