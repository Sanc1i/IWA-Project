import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginComponent } from './login/login.component';
import { StudentComponent } from './student/student.component';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { TeacherComponent } from './teacher/teacher.component';

@NgModule({
  declarations: [
    LoginComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TeacherComponent,
    StudentComponent
  ],
  exports: [
    LoginComponent,
    TeacherComponent,
    StudentComponent
  ]
})
export class PagesModule {}
