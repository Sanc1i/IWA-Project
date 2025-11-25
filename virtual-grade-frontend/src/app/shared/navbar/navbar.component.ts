import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { NavigationService } from '../../core/navigation.service';
import { NgIf } from '@angular/common';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterModule, NgIf],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit, OnDestroy {
  activeTab: string = '';
  role: string = '';
  isLoggedIn: boolean = false;

  private subscriptions: Subscription = new Subscription();

  constructor(
    private navigationService: NavigationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.subscriptions.add(
      this.navigationService.role$.subscribe(role => {
        this.role = role;
      })
    );

    this.subscriptions.add(
      this.navigationService.isLoggedIn$.subscribe(status => {
        this.isLoggedIn = status;
      })
    );

    this.subscriptions.add(
      this.navigationService.activeTab$.subscribe(tab => {
        this.activeTab = tab;
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  selectTab(tab: string): void {
    this.navigationService.setActiveTab(tab);
  }

  logout(): void {
    this.navigationService.logout();
    this.router.navigate(['/login']);
  }
}
