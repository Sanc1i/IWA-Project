import { Component, OnInit } from '@angular/core';
import { ApiService, Subject, Student, Teacher} from '../../../core/api.service'; 
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-subject-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './subject-management.component.html',
  styleUrls: ['./subject-management.component.css'] 
})
export class SubjectManagementComponent implements OnInit {
  message: string | null = null;
  newSubjectName: string = '';
  selectedSubjectId: number | null = null;
  selectedStudentId: number | null = null;
  selectedTeacherId: number | null = null;

  subjects: Subject[] = [];
  students: Student[] = [];
  teachers: Teacher[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadSubjects();
    this.loadStudents();
    this.loadTeachers();
  }

  loadSubjects(): void {
    this.apiService.getSubjects().subscribe({
      next: (data) => {

      console.log('Loaded subjects:', data);
        this.subjects = data;
        this.message = null;
      },
      error: (err) => {
        this.message = `Error loading subjects: ${err}`;
        console.error('Error loading subjects:', err);
      }
    });
  }

  loadStudents(): void {
    this.apiService.getStudents().subscribe({
      next: (data) => {
        this.students = data;
      },
      error: (err) => {
        this.message = `Error loading students: ${err}`;
        console.error('Error loading students:', err);
      }
    });
  }

  loadTeachers(): void {
    this.apiService.getTeachers().subscribe({
      next: (data) => {
        this.teachers = data;
      },
      error: (err) => {
        this.message = `Error loading teachers: ${err}`;
        console.error('Error loading teachers:', err);
      }
    });
  }

  
  createSubject(): void {
    if (!this.newSubjectName) {
      this.message = 'Subject name cannot be empty.';
      return;
    }

    const newSubject: Subject = { name: this.newSubjectName };
    this.apiService.createSubject(newSubject).subscribe({
      next: (subject) => {
        this.message = `Subject '${subject.name}' created successfully!`;
        this.newSubjectName = '';
        this.loadSubjects();
      },
      error: (err) => {
        this.message = `Error creating subject: ${err}`;
        console.error('Error creating subject:', err);
      }
    });
  }

  deleteSubject(id: number | undefined): void {
    if (id === undefined) {
      this.message = 'Cannot delete subject: ID is missing.';
      return;
    }

    this.apiService.deleteSubject(id).subscribe({
      next: () => {
        this.message = 'Subject deleted successfully!';
        this.loadSubjects();
      },
      error: (err) => {
        this.message = `Error deleting subject: ${err}`;
        console.error('Error deleting subject:', err);
      }
    });
  }

  
  assignStudent(): void {
  if (this.selectedSubjectId === null || this.selectedStudentId === null) {
    this.message = 'Please select both a subject and a student.';
    return;
  }
  
  this.apiService.assignSubjectToStudent(this.selectedStudentId, this.selectedSubjectId).subscribe({
    next: (response) => {
      const student = this.students.find(s => s.id === this.selectedStudentId);
      const subject = this.subjects.find(s => s.id === this.selectedSubjectId);
      this.message = `Student '${student?.name || 'Unknown'}' assigned to subject '${subject?.name || 'Unknown'}' successfully!`;
      this.selectedSubjectId = null;
      this.selectedStudentId = null;
      this.loadSubjects();
    },
    error: (err) => {
      console.error('Full error object:', err);
      if (err.status === 0) {
        this.message = 'Error: Unable to connect to server';
      } else if (err.status === 404) {
        this.message = 'Error: Student or subject not found';
      } else if (err.error?.message) {
        this.message = `Error: ${err.error.message}`;
      } else {
        this.message = `Error assigning student: ${err.message || 'Unknown error'}`;
      }
    }
  });
}

  assignTeacher(): void {
    if (this.selectedSubjectId === null || this.selectedTeacherId === null) {
      this.message = 'Please select both a subject and a teacher.';
      return;
    }
    
    const updates = { teacher: { id: this.selectedTeacherId } };
    this.apiService.partiallyUpdateSubject(this.selectedSubjectId, updates).subscribe({
      next: () => {
        const teacher = this.teachers.find(t => t.id === this.selectedTeacherId);
        const subject = this.subjects.find(s => s.id === this.selectedSubjectId);
        this.message = `Teacher '${teacher?.name || 'Unknown'}' assigned to subject '${subject?.name || 'Unknown'}' successfully!`;
        this.selectedSubjectId = null;
        this.selectedTeacherId = null;
        this.loadSubjects(); 
      },
      error: (err) => {
        this.message = `Error assigning teacher: ${err}`;
        console.error('Error assigning teacher:', err);
      }
    });
  }

  getTeacherName(subjectToFindTeacherFor: Subject): string {
    for (const teacher of this.teachers) {
      if (teacher.subjects && teacher.subjects.length > 0) {
        const foundSubject = teacher.subjects.find(
          teacherSubject => teacherSubject.id === subjectToFindTeacherFor.id
        );
        if (foundSubject) {
          return teacher.name; 
        }
      }
    }
    return 'None assigned';
  }

}