import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../shared/services/api.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {

  users: any[] = [];

  email = '';
  password = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {

    this.api.getUsers().subscribe((data: any) => {
      this.users = data;
    });
  }

  addOperator() {

    const user = {
      email: this.email
    };

    this.api.registerAdmin(user)
        .subscribe(() => {

          alert("Operator created and email sent");

          this.email = '';

          this.loadUsers();
        });
  }
  disable(id: number) {

    this.api.disableUser(id).subscribe(() => {
      this.loadUsers();
    });
  }

  enable(id: number) {

    this.api.enableUser(id).subscribe(() => {
      this.loadUsers();
    });
  }

  delete(id: number) {

    this.api.deleteUser(id).subscribe(() => {
      this.loadUsers();
    });
  }
}