import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface User {
  id?: number;
  email: string;
  name: string;
  role: string;
  type: string;
}

export interface Student {
  id?: number;
  name: string;
  user?: User;
  subjects?: Subject[];
}

export interface Teacher {
  id?: number;
  name: string;
  user?: User;
  subjects?: Subject[];
}

export interface Subject {
  id?: number;
  name: string;
  teacher?: Teacher;
  students?: Student[];
}

export interface Grade {
  id: number;
  value: number;
  description?: string;
  studentId: number;
  studentName: string;
  subjectId: number;
  subjectName: string;
  teacherName?: string;
}


export interface CreateAccountRequest {
  password: string;
  email: string;
  name: string;
  role: 'STUDENT' | 'TEACHER';
}

export interface StudentProfile {
  id: number;
  name: string;
  user: { 
    id: number;
    email: string;
    role: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  private handleError(error: HttpErrorResponse) {
  return throwError(() => error);
}

  getStudentByUserId(userId: number): Observable<StudentProfile> {
    return this.getStudents().pipe( 
      map((students: Student[]) => { 
        const foundStudent = students.find(student => student.user?.id === userId);
        if (foundStudent && foundStudent.id !== undefined && foundStudent.user && foundStudent.user.id !== undefined && foundStudent.user.role) {
          
          return foundStudent as StudentProfile;
        } else {
          
          throw new Error(`Student not found or required properties (id, user.id, user.role) missing for user ID: ${userId}`);
        }
      }),
      catchError(this.handleError)
    );
  }

  
  getStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(`${this.baseUrl}/students`)
      .pipe(catchError(this.handleError));
  }

  getStudentById(id: number): Observable<Student> {
    return this.http.get<Student>(`${this.baseUrl}/students/${id}`)
      .pipe(catchError(this.handleError));
  }

  createStudent(student: Student): Observable<Student> {
    return this.http.post<Student>(`${this.baseUrl}/students`, student)
      .pipe(catchError(this.handleError));
  }

  updateStudent(id: number, student: Student): Observable<Student> {
    return this.http.put<Student>(`${this.baseUrl}/students/${id}`, student)
      .pipe(catchError(this.handleError));
  }

  partiallyUpdateStudent(id: number, student: Partial<Student>): Observable<Student> {
    return this.http.patch<Student>(`${this.baseUrl}/students/${id}`, student)
      .pipe(catchError(this.handleError));
  }

  deleteStudent(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/students/${id}`)
      .pipe(catchError(this.handleError));
  }

  assignSubjectToStudent(studentId: number, subjectId: number): Observable<string> {
  return this.http.post(`${this.baseUrl}/students/${studentId}/subjects`, 
    { subjectId }, 
    { responseType: 'text' }
  ).pipe(catchError(this.handleError));
}

  
  getTeachers(): Observable<Teacher[]> {
    return this.http.get<Teacher[]>(`${this.baseUrl}/teachers`)
      .pipe(catchError(this.handleError));
  }

  getTeacherById(id: number): Observable<Teacher> {
    return this.http.get<Teacher>(`${this.baseUrl}/teachers/${id}`)
      .pipe(catchError(this.handleError));
  }

  createTeacher(teacher: Teacher): Observable<Teacher> {
    return this.http.post<Teacher>(`${this.baseUrl}/teachers`, teacher)
      .pipe(catchError(this.handleError));
  }

  updateTeacher(id: number, teacher: Teacher): Observable<Teacher> {
    return this.http.put<Teacher>(`${this.baseUrl}/teachers/${id}`, teacher)
      .pipe(catchError(this.handleError));
  }

  partiallyUpdateTeacher(id: number, teacher: Partial<Teacher>): Observable<Teacher> {
    return this.http.patch<Teacher>(`${this.baseUrl}/teachers/${id}`, teacher)
      .pipe(catchError(this.handleError));
  }

  deleteTeacher(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/teachers/${id}`)
      .pipe(catchError(this.handleError));
  }
  getSubjects(): Observable<Subject[]> {
    return this.http.get<Subject[]>(`${this.baseUrl}/subjects`)
      .pipe(catchError(this.handleError));
  }

  getSubjectById(id: number): Observable<Subject> {
    return this.http.get<Subject>(`${this.baseUrl}/subjects/${id}`)
      .pipe(catchError(this.handleError));
  }

  createSubject(subject: Subject): Observable<Subject> {
    return this.http.post<Subject>(`${this.baseUrl}/subjects`, subject)
      .pipe(catchError(this.handleError));
  }

  updateSubject(id: number, subject: Subject): Observable<Subject> {
    return this.http.put<Subject>(`${this.baseUrl}/subjects/${id}`, subject)
      .pipe(catchError(this.handleError));
  }

  partiallyUpdateSubject(id: number, updates: any): Observable<Subject> {
    return this.http.patch<Subject>(`${this.baseUrl}/subjects/${id}`, updates)
      .pipe(catchError(this.handleError));
  }

  deleteSubject(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/subjects/${id}`)
      .pipe(catchError(this.handleError));
  }

  
getAllGrades(): Observable<Grade[]> {
  return this.http.get<Grade[]>(`${this.baseUrl}/grades`)
    .pipe(catchError(this.handleError));
}

getGradeById(id: number): Observable<Grade> {
  return this.http.get<Grade>(`${this.baseUrl}/grades/${id}`)
    .pipe(catchError(this.handleError));
}

getGradesByStudentId(studentId: number): Observable<Grade[]> {
  return this.http.get<Grade[]>(`${this.baseUrl}/grades/student/${studentId}`)
    .pipe(catchError(this.handleError));
}

getGradesBySubjectId(subjectId: number): Observable<Grade[]> {
  return this.http.get<Grade[]>(`${this.baseUrl}/grades/subject/${subjectId}`)
    .pipe(catchError(this.handleError));
}

createGrade(grade: {
  value: number;
  description?: string;
  studentId: number;
  subjectId: number;
}): Observable<Grade> {
  return this.http.post<Grade>(`${this.baseUrl}/grades`, grade)
    .pipe(catchError(this.handleError));
}

updateGrade(id: number, grade: {
  value: number;
  description?: string;
}): Observable<Grade> {
  return this.http.put<Grade>(`${this.baseUrl}/grades/${id}`, grade)
    .pipe(catchError(this.handleError));
}

deleteGrade(id: number): Observable<void> {
  return this.http.delete<void>(`${this.baseUrl}/grades/${id}`)
    .pipe(catchError(this.handleError));
}


postGrade(gradeData: any): Observable<Grade> {
  return this.createGrade(gradeData);
}


  assignSubject(studentId: number, subjectId: number): Observable<string> {
    return this.assignSubjectToStudent(studentId, subjectId);
  }

  
  createUser(userData: CreateAccountRequest): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/auth/signup`, userData)
      .pipe(catchError(this.handleError));
  }
}