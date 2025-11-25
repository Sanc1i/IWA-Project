import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NavigationService {
  private activeTabSubject = new BehaviorSubject<string>('grades');
  
  public activeTab$: Observable<string> = this.activeTabSubject.asObservable();

  private roleSubject = new BehaviorSubject<string>('');
  public role$: Observable<string> = this.roleSubject.asObservable();

  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  public isLoggedIn$: Observable<boolean> = this.isLoggedInSubject.asObservable();

  constructor() {

    this.loadInitialState();
  }

  setActiveTab(tab: string): void {
    this.activeTabSubject.next(tab);

    sessionStorage.setItem('activeTab', tab);
  }

  getCurrentTab(): string {
    return this.activeTabSubject.value;
  }

  setRole(role: string): void {
    this.roleSubject.next(role);
    sessionStorage.setItem('userRole', role);
  }

  getCurrentRole(): string {
    return this.roleSubject.value;
  }

  setLoginStatus(status: boolean): void {
    this.isLoggedInSubject.next(status);
    sessionStorage.setItem('isLoggedIn', status.toString());
  }

  getLoginStatus(): boolean {
    return this.isLoggedInSubject.value;
  }

  logout(): void {
    this.setLoginStatus(false);
    this.setRole('');
    this.setActiveTab('grades');

    sessionStorage.removeItem('userRole');
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('activeTab');
  }

  private loadInitialState(): void {

    const savedTab = sessionStorage.getItem('activeTab');
    if (savedTab) {
      this.activeTabSubject.next(savedTab);
    }


    const savedRole = sessionStorage.getItem('userRole');
    if (savedRole) {
      this.roleSubject.next(savedRole);
    }


    const savedLoginStatus = sessionStorage.getItem('isLoggedIn');
    if (savedLoginStatus) {
      this.isLoggedInSubject.next(savedLoginStatus === 'true');
    }
  }

  resetToDefaultTab(role: string): void {
    const defaultTab = role === 'TEACHER' ? 'grades' : 'dashboard';
    this.setActiveTab(defaultTab);
  }
}