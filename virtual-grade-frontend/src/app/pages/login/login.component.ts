import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { NavigationService } from '../../core/navigation.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';

  constructor(private authService: AuthService, private router: Router, private navigationService: NavigationService) {}

  onSubmit() {
  this.authService.login(this.email, this.password).subscribe({
    next: (user) => {
      this.authService.saveUser(user);
      this.authService.setAutoLogout(user.token);
      this.navigationService.setLoginStatus(true);
      this.navigationService.setRole(user.role);

      if (user.role === 'TEACHER') {
        this.router.navigate(['/teacher']);
      } else if (user.role === 'STUDENT') {
        this.router.navigate(['/student']);
      } else {
        this.error = 'Invalid role';
      }
    },
    error: (err) => {
      this.error = 'Login failed. Please check your credentials.';
    }
  });
}

}
