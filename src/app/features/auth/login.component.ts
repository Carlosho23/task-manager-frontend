import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <h1 class="auth-title">Task Manager</h1>
        <p class="auth-subtitle">{{ isRegister ? 'Criar conta' : 'Entre para continuar' }}</p>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div *ngIf="isRegister" class="field">
            <label>Nome completo</label>
            <input formControlName="fullName" placeholder="Seu nome completo" />
            <span class="err" *ngIf="f['fullName'].touched && f['fullName'].invalid">Nome completo é obrigatório</span>
          </div>

          <div class="field">
            <label>Usuário</label>
            <input formControlName="username" placeholder="nome de usuário" />
            <span class="err" *ngIf="f['username'].touched && f['username'].invalid">Usuário é obrigatório</span>
          </div>

          <div *ngIf="isRegister" class="field">
            <label>E-mail</label>
            <input formControlName="email" type="email" placeholder="voce@exemplo.com" />
            <span class="err" *ngIf="f['email'].touched && f['email'].invalid">E-mail válido é obrigatório</span>
          </div>

          <div class="field">
            <label>Senha</label>
            <input formControlName="password" type="password" placeholder="••••••••" />
            <span class="err" *ngIf="f['password'].touched && f['password'].invalid">Mínimo 6 caracteres</span>
          </div>

          <button type="submit" [disabled]="loading || form.invalid" class="btn-primary">
            {{ loading ? 'Carregando…' : (isRegister ? 'Criar conta' : 'Entrar') }}
          </button>
        </form>

        <p class="toggle">
          {{ isRegister ? 'Já tem uma conta?' : 'Não tem uma conta?' }}
          <a (click)="toggleMode()">{{ isRegister ? 'Entrar' : 'Cadastrar' }}</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f0f4f8;
    }
    .auth-card {
      background: #fff;
      padding: 2.5rem;
      border-radius: 12px;
      box-shadow: 0 4px 24px rgba(0,0,0,.08);
      width: 100%;
      max-width: 400px;
    }
    .auth-title    { font-size: 1.6rem; font-weight: 700; color: #1a237e; margin: 0 0 .25rem; }
    .auth-subtitle { color: #666; margin: 0 0 1.5rem; font-size: .95rem; }
    .field         { margin-bottom: 1rem; display: flex; flex-direction: column; gap: .35rem; }
    label          { font-size: .85rem; font-weight: 500; color: #444; }
    input          { padding: .6rem .8rem; border: 1px solid #ddd; border-radius: 6px; font-size: .95rem; }
    input:focus    { outline: none; border-color: #3f51b5; }
    .err           { font-size: .78rem; color: #c62828; }
    .btn-primary   { width: 100%; padding: .7rem; background: #3f51b5; color: #fff; border: none;
                     border-radius: 6px; font-size: 1rem; cursor: pointer; margin-top: .5rem; }
    .btn-primary:disabled { opacity: .6; cursor: not-allowed; }
    .toggle        { text-align: center; margin-top: 1.25rem; font-size: .9rem; color: #555; }
    .toggle a      { color: #3f51b5; cursor: pointer; text-decoration: underline; }
  `]
})
export class LoginComponent {
  isRegister = false;
  loading    = false;

  form = this.fb.group({
    fullName: [''],
    username: ['', Validators.required],
    email:    [''],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  get f() { return this.form.controls; }

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private toast: ToastService,
    private router: Router
  ) {}

  toggleMode() {
    this.isRegister = !this.isRegister;
    if (this.isRegister) {
      this.f['fullName'].setValidators(Validators.required);
      this.f['email'].setValidators([Validators.required, Validators.email]);
    } else {
      this.f['fullName'].clearValidators();
      this.f['email'].clearValidators();
    }
    this.f['fullName'].updateValueAndValidity();
    this.f['email'].updateValueAndValidity();
    this.form.reset();
  }

  submit() {
    if (this.form.invalid) return;
    this.loading = true;

    const obs = this.isRegister
      ? this.auth.register({
          fullName: this.f['fullName'].value!,
          username: this.f['username'].value!,
          email:    this.f['email'].value!,
          password: this.f['password'].value!
        })
      : this.auth.login({
          username: this.f['username'].value!,
          password: this.f['password'].value!
        });

    if (this.isRegister) {
      obs.subscribe({
        next: () => {
          this.loading = false;
          this.toast.success('Conta criada! Faça login para continuar.');
          this.toggleMode();
        },
        error: (err) => {
          this.loading = false;
          const body = err?.error;
          if (Array.isArray(body) && body.length) {
            const msg = body.map((e: any) => e.defaultMessage || e.code).filter(Boolean).join(', ');
            this.toast.error(msg || 'Falha no cadastro');
          } else if (typeof body === 'string') {
            this.toast.error(body);
          } else {
            this.toast.error('Ocorreu um erro. Tente novamente.');
          }
        }
      });
    } else {
      obs.subscribe({
        next: () => {
          this.loading = false;
          this.toast.success('Bem-vindo!');
          this.router.navigate(['/projects']);
        },
        error: (err) => {
          this.loading = false;
          const body = err?.error;
          if (typeof body === 'string') {
            this.toast.error(body);
          } else if (err.status === 401) {
            this.toast.error('Usuário ou senha inválidos');
          } else {
            this.toast.error('Ocorreu um erro. Tente novamente.');
          }
        }
      });
    }
  }
}
