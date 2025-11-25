import { TestBed } from '@angular/core/testing';
import { AuthGuard } from './auth.guard';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    const authSpy = jasmine.createSpyObj('AuthService', ['getUser']);
    const routerMock = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        AuthGuard,
        { provide: AuthService, useValue: authSpy },
        { provide: Router, useValue: routerMock }
      ]
    });

    guard = TestBed.inject(AuthGuard);
    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should allow activation for valid user and role', () => {
    authServiceSpy.getUser.and.returnValue({ role: 'STUDENT', token: 'abc' });
    const route: any = { data: { role: 'STUDENT' } };
    const state: any = {};

    const result = guard.canActivate(route, state);
    expect(result).toBeTrue();
  });

  it('should block activation if user not logged in', () => {
    authServiceSpy.getUser.and.returnValue(null);
    const route: any = { data: { role: 'STUDENT' } };
    const state: any = {};

    const result = guard.canActivate(route, state);
    expect(result).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should block activation if role mismatch', () => {
    authServiceSpy.getUser.and.returnValue({ role: 'STUDENT', token: 'abc' });
    const route: any = { data: { role: 'TEACHER' } };
    const state: any = {};

    const result = guard.canActivate(route, state);
    expect(result).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/unauthorized']);
  });
});
