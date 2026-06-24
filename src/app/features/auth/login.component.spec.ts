import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { LoginComponent } from './login.component';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let toastServiceSpy: jasmine.SpyObj<ToastService>;
  let routerSpy: jasmine.SpyObj<Router>;

  const mockAuthResponse = {
    token: 'jwt-token',
    userId: 'abc-123',
    username: 'alice',
    fullName: 'Alice Smith'
  };

  beforeEach(async () => {
    authServiceSpy  = jasmine.createSpyObj('AuthService',  ['login', 'register']);
    toastServiceSpy = jasmine.createSpyObj('ToastService', ['success', 'error', 'info']);
    routerSpy       = jasmine.createSpyObj('Router',       ['navigate']);

    await TestBed.configureTestingModule({
      declarations: [LoginComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: AuthService,  useValue: authServiceSpy  },
        { provide: ToastService, useValue: toastServiceSpy },
        { provide: Router,       useValue: routerSpy       }
      ]
    }).compileComponents();

    fixture   = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('form validation', () => {
    it('should be invalid when empty', () => {
      expect(component.form.invalid).toBeTrue();
    });

    it('should be valid with username and password (login mode)', () => {
      component.form.patchValue({ username: 'alice', password: 'password' });
      expect(component.form.valid).toBeTrue();
    });

    it('should be invalid in register mode when fullName is empty', () => {
      component.toggleMode();
      component.form.patchValue({ fullName: '', username: 'alice', email: 'alice@test.com', password: 'password' });
      expect(component.form.invalid).toBeTrue();
    });

    it('should be invalid in register mode with malformed email', () => {
      component.toggleMode();
      component.form.patchValue({ fullName: 'Alice', username: 'alice', email: 'not-an-email', password: 'password' });
      expect(component.form.invalid).toBeTrue();
    });

    it('should be valid in register mode when all fields are filled', () => {
      component.toggleMode();
      component.form.patchValue({ fullName: 'Alice Smith', username: 'alice', email: 'alice@test.com', password: 'password' });
      expect(component.form.valid).toBeTrue();
    });
  });

  describe('login flow', () => {
    beforeEach(() => {
      component.form.patchValue({ username: 'alice', password: 'password' });
      authServiceSpy.login.and.returnValue(of(mockAuthResponse));
    });

    it('should call AuthService.login with form values', () => {
      component.submit();
      expect(authServiceSpy.login).toHaveBeenCalledWith({
        username: 'alice',
        password: 'password'
      });
    });

    it('should navigate to /projects on success', () => {
      component.submit();
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/projects']);
    });

    it('should show success toast on successful login', () => {
      component.submit();
      expect(toastServiceSpy.success).toHaveBeenCalledWith('Welcome!');
    });

    it('should reset loading flag on error', () => {
      authServiceSpy.login.and.returnValue(throwError(() => new Error('Bad credentials')));
      component.submit();
      expect(component.loading).toBeFalse();
    });

    it('should not call AuthService.login if form is invalid', () => {
      component.form.patchValue({ username: '', password: '' });
      component.submit();
      expect(authServiceSpy.login).not.toHaveBeenCalled();
    });
  });

  describe('register flow', () => {
    beforeEach(() => {
      component.toggleMode();
      component.form.patchValue({ fullName: 'Alice Smith', username: 'alice', email: 'alice@test.com', password: 'password' });
      authServiceSpy.register.and.returnValue(of(mockAuthResponse));
    });

    it('should call AuthService.register with form values', () => {
      component.submit();
      expect(authServiceSpy.register).toHaveBeenCalledWith({
        fullName: 'Alice Smith',
        username: 'alice',
        email:    'alice@test.com',
        password: 'password'
      });
    });

    it('should navigate to /projects after successful registration', () => {
      component.submit();
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/projects']);
    });
  });

  describe('toggleMode', () => {
    it('should start in login mode', () => {
      expect(component.isRegister).toBeFalse();
    });

    it('should switch to register mode on first toggle', () => {
      component.toggleMode();
      expect(component.isRegister).toBeTrue();
    });

    it('should switch back to login mode on second toggle', () => {
      component.toggleMode();
      component.toggleMode();
      expect(component.isRegister).toBeFalse();
    });

    it('should require fullName and email fields in register mode', () => {
      component.toggleMode();
      expect(component.f['fullName'].validator).toBeTruthy();
      expect(component.f['email'].validator).toBeTruthy();
    });

    it('should clear fullName and email validators in login mode', () => {
      component.toggleMode();
      component.toggleMode();
      expect(component.f['fullName'].validator).toBeNull();
      expect(component.f['email'].validator).toBeNull();
    });

    it('should reset form on toggle', () => {
      component.form.patchValue({ username: 'alice', password: 'pass' });
      component.toggleMode();
      expect(component.f['username'].value).toBeFalsy();
    });
  });
});
