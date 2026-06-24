import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';
import { ProjectService } from '../../core/services/project.service';
import { ProjectState } from '../../state/project.state';
import { ToastService } from '../../core/services/toast.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-project-list',
  template: `
    <div class="page">
      <header class="page-header">
        <h1>Meus Projetos</h1>
        <div class="header-actions">
          <span class="user-badge">{{ auth.currentUser()?.fullName }}</span>
          <button class="btn-outline" (click)="auth.logout()">Sair</button>
        </div>
      </header>

      <div class="toolbar">
        <button class="btn-primary" (click)="showForm = !showForm">
          {{ showForm ? 'Cancelar' : '+ Novo Projeto' }}
        </button>
      </div>

      <!-- Formulário de novo projeto -->
      <div class="card form-card" *ngIf="showForm">
        <h3>Novo Projeto</h3>
        <form [formGroup]="form" (ngSubmit)="createProject()">
          <div class="field">
            <label>Nome *</label>
            <input formControlName="name" placeholder="Nome do projeto" />
          </div>
          <div class="field">
            <label>Descrição</label>
            <textarea formControlName="description" placeholder="Sobre o que é este projeto?" rows="3"></textarea>
          </div>
          <button type="submit" [disabled]="form.invalid || saving" class="btn-primary">
            {{ saving ? 'Criando…' : 'Criar' }}
          </button>
        </form>
      </div>

      <!-- Carregando -->
      <div class="loading" *ngIf="state.loading()">Carregando projetos…</div>

      <!-- Estado vazio -->
      <div class="empty" *ngIf="!state.loading() && state.projects().length === 0">
        Nenhum projeto ainda. Crie o seu primeiro!
      </div>

      <!-- Grade de projetos -->
      <div class="grid" *ngIf="!state.loading()">
        <div class="project-card" *ngFor="let p of state.projects()" (click)="open(p.projectId)">
          <div class="project-name">{{ p.name }}</div>
          <div class="project-desc">{{ p.description }}</div>
          <div class="project-meta">
            <span class="owner">Dono: {{ p.owner.fullName }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page        { max-width: 1100px; margin: 0 auto; padding: 2rem 1.5rem; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    h1           { font-size: 1.6rem; color: #1a237e; margin: 0; }
    .header-actions { display: flex; align-items: center; gap: .75rem; }
    .user-badge  { font-size: .85rem; background: #e8eaf6; color: #3f51b5; padding: .3rem .75rem; border-radius: 20px; }
    .toolbar     { margin-bottom: 1.25rem; }
    .form-card   { background: #fff; border-radius: 10px; padding: 1.5rem; margin-bottom: 1.5rem;
                   box-shadow: 0 2px 12px rgba(0,0,0,.06); }
    h3           { margin: 0 0 1rem; color: #333; }
    .field       { margin-bottom: .9rem; display: flex; flex-direction: column; gap: .3rem; }
    label        { font-size: .85rem; font-weight: 500; color: #555; }
    input, textarea { padding: .55rem .8rem; border: 1px solid #ddd; border-radius: 6px; font-size: .9rem; }
    .grid        { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem; }
    .project-card { background: #fff; border-radius: 10px; padding: 1.25rem; cursor: pointer;
                    box-shadow: 0 2px 12px rgba(0,0,0,.06); transition: box-shadow .15s;
                    border: 1px solid #e0e0e0; }
    .project-card:hover { box-shadow: 0 4px 20px rgba(63,81,181,.15); border-color: #9fa8da; }
    .project-name { font-size: 1.05rem; font-weight: 600; color: #1a237e; margin-bottom: .4rem; }
    .project-desc { font-size: .88rem; color: #666; margin-bottom: .75rem; }
    .project-meta { display: flex; justify-content: flex-end; font-size: .8rem; color: #999; }
    .btn-primary  { padding: .55rem 1.2rem; background: #3f51b5; color: #fff; border: none;
                    border-radius: 6px; cursor: pointer; font-size: .9rem; }
    .btn-primary:disabled { opacity: .6; }
    .btn-outline  { padding: .45rem 1rem; background: transparent; color: #3f51b5;
                    border: 1px solid #3f51b5; border-radius: 6px; cursor: pointer; font-size: .85rem; }
    .loading, .empty { text-align: center; padding: 3rem; color: #999; }
  `]
})
export class ProjectListComponent implements OnInit {
  showForm = false;
  saving   = false;

  form = this.fb.group({
    name:        ['', Validators.required],
    description: ['']
  });

  constructor(
    readonly state: ProjectState,
    readonly auth: AuthService,
    private projects: ProjectService,
    private toast: ToastService,
    private router: Router,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.state.setLoading(true);
    this.projects.list().subscribe({
      next: res => {
        this.state.setProjects(res.content);
        this.state.setLoading(false);
      },
      error: () => this.state.setLoading(false)
    });
  }

  createProject() {
    if (this.form.invalid) return;
    this.saving = true;
    this.projects.create({
      name:        this.form.value.name!,
      description: this.form.value.description ?? ''
    }).subscribe({
      next: p => {
        this.state.upsert(p);
        this.toast.success('Projeto criado!');
        this.showForm = false;
        this.form.reset();
        this.saving = false;
      },
      error: () => { this.saving = false; }
    });
  }

  open(id: string) {
    this.router.navigate(['/projects', id]);
  }
}
