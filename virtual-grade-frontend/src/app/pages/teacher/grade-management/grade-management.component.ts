import { Component, OnInit } from '@angular/core';
import { ApiService, Student, Subject, Grade } from '../../../core/api.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-grade-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './grade-management.component.html',
  styleUrls: ['./grade-management.component.css']
})
export class GradeManagementComponent implements OnInit {
  message: string | null = null;
  students: Student[] = [];
  filteredStudents: Student[] = [];
  subjects: Subject[] = [];
  grades: Grade[] = [];

  columnFilter: string = '';
  sortOption: string = 'alphabetic';

  showAddGradeForm: boolean = false;
  selectedStudentForGrade: Student | null = null;
  selectedSubjectForGrade: Subject | null = null;
  newGradeValue: number = 1;
  newGradeDescription: string = '';
  expandedStudents: Set<number> = new Set();

  constructor(private apiService: ApiService) { }

  ngOnInit(): void {
    this.loadStudents();
    this.loadSubjects();
    this.loadGrades();
  }

  loadStudents(): void {
    this.apiService.getStudents().subscribe({
      next: (data) => {
        this.students = data;
        this.applyFilters();
        this.message = null;
        console.log('Loaded students:', data);
      },
      error: (err) => {
        this.message = `Error loading students: ${err}`;
        console.error('Error loading students:', err);
      }
    });
  }

  loadSubjects(): void {
    this.apiService.getSubjects().subscribe({
      next: (data) => {
        this.subjects = data;
        this.message = null;
        console.log('Loaded subjects:', data);
      },
      error: (err) => {
        this.message = `Error loading subjects: ${err}`;
        console.error('Error loading subjects:', err);
      }
    });
  }

  loadGrades(): void {
    this.apiService.getAllGrades().subscribe({
      next: (data) => {
        this.grades = data;
        this.message = null;
        console.log('Loaded grades:', data);
      },
      error: (err) => {
        this.message = `Error loading grades: ${err}`;
        console.error('Error loading grades:', err);
      }
    });
  }

  applyFilters(): void {
    let tempStudents = [...this.students];

    if (this.columnFilter) {
      tempStudents = tempStudents.filter(student =>
        student.name.toLowerCase().includes(this.columnFilter.toLowerCase())
      );
    }
    this.applySorting(tempStudents);

    this.filteredStudents = tempStudents;
  }

  applySorting(students: Student[]): void {
    switch (this.sortOption) {
      case 'alphabetic':
        students.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'reverse-alphabetic':
        students.sort((a, b) => b.name.localeCompare(a.name));
        break;
      default:
        break;
    }
  }

  onColumnFilterChange(): void {
    this.applyFilters();
  }

  onSortChange(): void {
    this.applyFilters();
  }

  getStudentGrades(studentName: string, subjectName: string): Grade[] {
    return this.grades.filter(grade => {
      const matchesStudent = grade.studentName === studentName;
      const matchesSubject = subjectName ? grade.subjectName === subjectName : true;
      return matchesStudent && matchesSubject;
    });
  }

  getSubjectGrades(studentName: string, subjectName: string): Grade[] {
    return this.grades.filter(grade =>
      grade.studentName === studentName && grade.subjectName === subjectName
    );
  }

  getAverageGrade(studentName: string, subjectName: string): number | null {
    const grades = this.getStudentGrades(studentName, subjectName);
    if (grades.length === 0) return null;

    const sum = grades.reduce((acc, grade) => acc + grade.value, 0);
    return Math.round((sum / grades.length) * 100) / 100;
  }

  toggleStudentGrades(studentId: number): void {
    if (this.expandedStudents.has(studentId)) {
      this.expandedStudents.delete(studentId);
    } else {
      this.expandedStudents.add(studentId);
    }
  }

  isStudentExpanded(studentId: number): boolean {
    return this.expandedStudents.has(studentId);
  }

  handleSubjectSelectionForGrade(student: Student, subjectId: number): void {
    const selectedSubject = this.subjects.find(s => s.id === subjectId);
    if (selectedSubject) {
      this.openAddGradeForm(student, selectedSubject);
    } else {
      this.message = 'Selected subject not found.';
      console.error('Error: Selected subject not found for ID:', subjectId);
    }
  }

  openAddGradeForm(student: Student, subject: Subject): void {
    this.selectedStudentForGrade = student;
    this.selectedSubjectForGrade = subject;
    this.newGradeValue = 1;
    this.newGradeDescription = '';
    this.showAddGradeForm = true;
    this.message = null;
  }

  closeAddGradeForm(): void {
    this.showAddGradeForm = false;
    this.selectedStudentForGrade = null;
    this.selectedSubjectForGrade = null;
  }

  submitGrade(): void {
    if (!this.selectedStudentForGrade || !this.selectedSubjectForGrade || !this.newGradeValue) {
      this.message = 'Please select a student, subject, and enter a grade value.';
      return;
    }

    if (this.newGradeValue < 1 || this.newGradeValue > 5) {
      this.message = 'Grade value must be between 1 and 5.';
      return;
    }
    if (!this.selectedStudentForGrade?.id || !this.selectedSubjectForGrade?.id) {
      this.message = 'Missing student or subject ID.';
      return;
    }

    const newGradeRequest = {
      value: this.newGradeValue,
      description: this.newGradeDescription,
      studentId: this.selectedStudentForGrade!.id,
      subjectId: this.selectedSubjectForGrade!.id
    };

    this.apiService.createGrade(newGradeRequest).subscribe({
      next: (grade) => {
        this.message = `Grade ${grade.value} for ${grade.studentName} in ${grade.subjectName} added successfully!`;
        this.closeAddGradeForm();
        this.loadGrades();
        this.loadStudents();
      },
      error: (err) => {
        this.message = `Error adding grade: ${err}`;
        console.error('Error adding grade:', err);
      }
    });
  }
  getGradeColor(value: number): string {
    if (value >= 4) return 'grade-excellent';
    if (value >= 3) return 'grade-good';
    if (value >= 2) return 'grade-fair';
    return 'grade-poor';
  }

  deleteGrade(gradeId: number): void {
    if (confirm('Are you sure you want to delete this grade?')) {
      this.apiService.deleteGrade(gradeId).subscribe({
        next: () => {
          this.message = 'Grade deleted successfully!';
          this.loadGrades();
          this.loadStudents();
        },
        error: (err) => {
          this.message = `Error deleting grade: ${err}`;
          console.error('Error deleting grade:', err);
        }
      });
    }
  }
}