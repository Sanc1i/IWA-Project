import { Component, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GradeManagementComponent } from './grade-management/grade-management.component';
import { AccountManagementComponent } from './account-management/account-management.component';
import { SubjectManagementComponent } from './subject-management/subject-management.component';
import { NavigationService } from '../../core/navigation.service';

@Component({
  selector: 'app-teacher',
  standalone: true,
  imports: [CommonModule, FormsModule, GradeManagementComponent, AccountManagementComponent, SubjectManagementComponent], // ✅ Add FormsModule here
  templateUrl: './teacher.component.html',
  styleUrls: ['./teacher.component.css']
})
export class TeacherComponent implements OnInit {
  activeTab: string = 'grades';

  private subscriptions: Subscription = new Subscription();

  constructor(private navigationService: NavigationService) {}

  ngOnInit() {
    this.subscriptions.add(
      this.navigationService.activeTab$.subscribe(tab => {
        this.activeTab = tab;
      })
    );
  }
}
