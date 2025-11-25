import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/api.service';
import { AuthService } from '../../../core/auth.service';

@Component({
  selector: 'app-account-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './account-management.component.html',
  styleUrls: ['./account-management.component.css']
})
export class AccountManagementComponent implements OnInit {
  newPassword = '';
  newEmail = '';
  newName = '';
  newRole: 'STUDENT' | 'TEACHER' = 'STUDENT';
  message = '';
  errorMessage = '';
  students: any[] = [];
  teachers: any[] = [];
  loggedInUserEmail: string | null = null;

  constructor(private api: ApiService, private auth: AuthService) { }

  ngOnInit() {
    this.loggedInUserEmail = this.auth.getLoggedInUserEmail();
    this.loadStudents();
    this.loadTeachers();
  }

  createAccount() {
    if (!this.newPassword || !this.newEmail || !this.newName) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    const user = {
      password: this.newPassword,
      email: this.newEmail,
      name: this.newName,
      role: this.newRole,
    };

    this.api.createUser(user).subscribe({
      next: () => {
        this.message = 'Account created successfully!';
        this.errorMessage = '';
        this.clearForm();
        this.loadStudents();
        this.loadTeachers();
      },
      error: (err) => {
        if (err.status === 400) {
          this.errorMessage = 'Email already exists.';
        } else {
          this.errorMessage = 'Failed to create account: ' + (err.error?.message || err.message);
        }
        this.message = '';
      }
    });
  }

  deleteStudent(id: number, email: string) {
    if (confirm(`Are you sure you want to delete student ${email}?`)) {
      this.api.deleteStudent(id).subscribe({
        next: () => {
          this.message = 'Student deleted successfully!';
          this.errorMessage = '';
          this.loadStudents();
        },
        error: (err) => {
          this.errorMessage = 'Failed to delete student: ' + (err.error?.message || err.message);
          this.message = '';
        }
      });
    }
  }

  deleteTeacher(id: number, username: string) {
    this.api.getTeacherById(id).subscribe({
      next: (teacher) => {
        if (this.loggedInUserEmail === teacher.user?.email) {
          this.errorMessage = 'You cannot delete the currently logged-in teacher account.';
          this.message = '';
          return;
        }

        if (confirm(`Are you sure you want to delete teacher ${username}?`)) {
          this.api.deleteTeacher(id).subscribe({
            next: () => {
              this.message = 'Teacher deleted successfully!';
              this.errorMessage = '';
              this.loadTeachers();
            },
            error: (err) => {
              if (err.status === 400) {
                this.errorMessage = err.error?.message || 'Cannot delete teacher with assigned subjects.';
              } else {
                this.errorMessage = 'Failed to delete teacher: ' + (err.error?.message || err.message);
              }
              this.message = '';
            }
          });
        }
      },
      error: (err) => {
        this.errorMessage = 'Failed to retrieve teacher details: ' + (err.error?.message || err.message);
        this.message = '';
      }
    });
  }

  private loadStudents() {
    this.api.getStudents().subscribe({
      next: (data) => {
        this.students = data;
      },
      error: (err) => {
        this.students = [];
        this.errorMessage = 'Failed to load students: ' + (err.error?.message || err.message);
      }
    });
  }

  private loadTeachers() {
    this.api.getTeachers().subscribe({
      next: (data) => {
        this.teachers = data;
      },
      error: (err) => {
        this.teachers = [];
        this.errorMessage = 'Failed to load teachers: ' + (err.error?.message || err.message);
      }
    });
  }

  private clearForm() {
    this.newPassword = '';
    this.newEmail = '';
    this.newName = '';
    this.newRole = 'STUDENT';
  }
}