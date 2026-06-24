import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectService } from '../../core/services/project.service';
import { ProjectState } from '../../state/project.state';
import { ToastService } from '../../core/services/toast.service';
import { AuthService } from '../../core/services/auth.service';
import { Project, ProjectMember } from '../../core/models/project.model';

@Component({
  selector: 'app-project-detail',
  template: `
    <div class="page" *ngIf="project">
      <header class="page-header">
        <button class="btn-back" (click)="router.navigate(['/projects'])">← Projetos</button>
        <h1>{{ project.name }}</h1>
        <button class="btn-danger-sm" (click)="deleteProject()">Excluir</button>
      </header>
      <p class="desc">{{ project.description }}</p>

      <div class="members-section">
        <h3>Membros ({{ members.length }})</h3>
        <div class="members-list">
          <div class="member-chip" *ngFor="let m of members">
            <span class="member-name">{{ m.user.fullName }}</span>
            <span class="role-badge role-{{ m.role.toLowerCase() }}">{{ m.role }}</span>
            <button
              *ngIf="isCurrentUserAdmin() && m.user.userId !== auth.currentUser()?.userId"
              class="remove-btn"
              (click)="removeMember(m.user.userId)"
            >✕</button>
          </div>
        </div>
      </div>

      <div class="nav-actions">
        <button class="btn-primary" (click)="router.navigate(['/projects', project.projectId, 'tasks'])">
          Ver Quadro de Tarefas →
        </button>
      </div>
    </div>

    <div class="loading" *ngIf="!project">Carregando projeto…</div>
  `,
  styles: [`
    .page        { max-width: 900px; margin: 0 auto; padding: 2rem 1.5rem; }
    .page-header { display: flex; align-items: center; gap: 1rem; margin-bottom: .75rem; }
    h1           { font-size: 1.5rem; color: #1a237e; margin: 0; flex: 1; }
    .desc        { color: #666; margin-bottom: 1.5rem; }
    h3           { font-size: 1rem; color: #444; margin-bottom: .75rem; }
    .members-list { display: flex; flex-wrap: wrap; gap: .5rem; margin-bottom: 2rem; }
    .member-chip { display: flex; align-items: center; gap: .4rem; background: #f5f5f5;
                   border-radius: 20px; padding: .35rem .75rem; }
    .member-name { font-size: .85rem; color: #333; }
    .role-badge  { font-size: .72rem; padding: .15rem .5rem; border-radius: 10px; font-weight: 600; }
    .role-admin  { background: #e8eaf6; color: #3f51b5; }
    .role-member { background: #e8f5e9; color: #2e7d32; }
    .remove-btn  { border: none; background: none; color: #c62828; cursor: pointer; font-size: .9rem; padding: 0; }
    .btn-back    { padding: .4rem .8rem; background: #eee; border: none; border-radius: 6px; cursor: pointer; }
    .btn-primary { padding: .6rem 1.4rem; background: #3f51b5; color: #fff; border: none;
                   border-radius: 6px; cursor: pointer; font-size: .95rem; }
    .btn-danger-sm { padding: .4rem .9rem; background: #c62828; color: #fff; border: none;
                     border-radius: 6px; cursor: pointer; font-size: .85rem; }
    .nav-actions { margin-top: 1.5rem; }
    .loading     { text-align: center; padding: 3rem; color: #999; }
  `]
})
export class ProjectDetailComponent implements OnInit {
  project: Project | null = null;
  members: ProjectMember[] = [];
  projectId!: string;

  constructor(
    readonly auth: AuthService,
    readonly router: Router,
    private route: ActivatedRoute,
    private projectService: ProjectService,
    private state: ProjectState,
    private toast: ToastService
  ) {}

  ngOnInit() {
    this.projectId = this.route.snapshot.paramMap.get('id')!;
    this.projectService.getById(this.projectId).subscribe({
      next: p => {
        this.project = p;
        this.state.setSelected(p);
      }
    });
    this.projectService.getMembers(this.projectId).subscribe({
      next: members => { this.members = members; }
    });
  }

  isCurrentUserAdmin(): boolean {
    const me = this.auth.currentUser();
    return !!this.members.find(
      m => m.user.userId === me?.userId && m.role === 'ADMIN'
    );
  }

  removeMember(userId: string) {
    this.projectService.removeMember(this.projectId, userId).subscribe({
      next: () => {
        this.members = this.members.filter(m => m.user.userId !== userId);
        this.toast.success('Membro removido');
      }
    });
  }

  deleteProject() {
    if (!confirm('Excluir este projeto?')) return;
    this.projectService.delete(this.projectId).subscribe({
      next: () => {
        this.state.remove(this.projectId);
        this.toast.success('Projeto excluído');
        this.router.navigate(['/projects']);
      }
    });
  }
}
