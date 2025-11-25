import { Component, OnInit } from '@angular/core';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { AuthService } from '../../core/auth.service';
import { RouterModule } from '@angular/router';
import { ApiService, Grade, StudentProfile } from '../../core/api.service';

@Component({
  selector: 'app-student',
  standalone: true,
  imports: [CommonModule, RouterModule, NgIf, NgFor],
  templateUrl: './student.component.html',
  styleUrls: ['./student.component.css']
})
export class StudentComponent implements OnInit {
  studentGrades: Grade[] = [];
  error: string = '';
  private studentId: number | null = null;

  constructor(private authService: AuthService, private apiService: ApiService) { }

  ngOnInit(): void {
    const authenticatedUser = this.authService.getUser();
    console.log('User from AuthService:', authenticatedUser);
    if (authenticatedUser && typeof authenticatedUser.id === 'number') {
      
      const userId = authenticatedUser.id;
      console.log(`Authenticated User ID (from AuthService): ${userId}`);
      this.apiService.getStudentByUserId(userId).subscribe({
        next: (studentData: StudentProfile) => {
          if (studentData && typeof studentData.id === 'number') {
            this.studentId = studentData.id;
            console.log(`Resolved Student ID: ${this.studentId}`);
            this.fetchGradesForStudent();
          } else {
            this.error = 'Could not find student profile for the authenticated user.';
          }
        },
        error: (err) => {
          console.error('Failed to load student profile:', err);
          this.error = 'Failed to load student profile: ' + (err.message || 'Unknown error');
        }
      });
    } else {
      this.error = 'User not authenticated or missing ID. Please log in.';
    }
  }

  fetchGradesForStudent(): void {

    if (this.studentId === null) {
      this.error = 'Student ID is not available. Cannot fetch grades.';
      return;
    }

    console.log(`Attempting to fetch grades for studentId: ${this.studentId}`);


    this.apiService.getGradesByStudentId(this.studentId).subscribe({
      next: (data: Grade[]) => {
        this.studentGrades = data;
        if (this.studentGrades.length === 0) {

          this.error = 'No grades found for this student.';
        } else {
          this.error = '';
        }
      },
      error: (err) => {
        console.error('Failed to load student grades:', err);

        this.error = 'Failed to load grades: ' + (err.message || 'Unknown error');
      },
    });
  }

  uniqueSubjectNames(): string[] {
    if (!this.studentGrades || this.studentGrades.length === 0) {
      return [];
    }
    const subjectNames = this.studentGrades.map(grade => grade.subjectName);
    return [...new Set(subjectNames)];
  }

  getGradesForSubject(subjectName: string): Grade[] {
    return this.studentGrades.filter(grade => grade.subjectName === subjectName);
  }

  getAverageGradeForSubject(subjectName: string): number {
    const grades = this.getGradesForSubject(subjectName);
    if (grades.length === 0) {
      return 0;
    }
    const sum = grades.reduce((acc, grade) => acc + grade.value, 0);
    return parseFloat((sum / grades.length).toFixed(2));
  }
}
