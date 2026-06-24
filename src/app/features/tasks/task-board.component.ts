import { Component, OnInit, computed } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { TaskState } from '../../state/task.state';
import { ToastService } from '../../core/services/toast.service';
import { AuthService } from '../../core/services/auth.service';
import { Project, ProjectMember } from '../../core/models/project.model';
import { PageResponse, Task, TaskHistory, TaskRequest, TaskStatus } from '../../core/models/task.model';

@Component({
  selector: 'app-task-board',
  template: `
    <div class="page">
      <!-- Header -->
      <header class="page-header">
        <button class="btn-back" (click)="router.navigate(['/projects', projectId])">← {{ project?.name }}</button>
        <div class="header-right">
          <span class="user-badge">{{ auth.currentUser()?.fullName }}</span>
          <button class="btn-outline-sm" (click)="auth.logout()">Sair</button>
        </div>
      </header>

      <!-- Filters -->
      <div class="filters">
        <input class="search-input" [(ngModel)]="searchQ" (input)="onSearch()" placeholder="Buscar tarefas…" />
        <select [(ngModel)]="filterPriority" (change)="loadTasks()">
          <option value="">Todas as prioridades</option>
          <option value="LOW">BAIXA</option>
          <option value="MEDIUM">MÉDIA</option>
          <option value="HIGH">ALTA</option>
          <option value="CRITICAL">CRÍTICA</option>
        </select>
        <select [(ngModel)]="filterAssignee" (change)="loadTasks()">
          <option value="">Todos os responsáveis</option>
          <option *ngFor="let m of members" [value]="m.user.userId">{{ m.user.fullName }}</option>
        </select>
        <button class="btn-primary-sm" (click)="showReport = !showReport">
          {{ showReport ? 'Ocultar Relatório' : 'Relatório' }}
        </button>
      </div>

      <!-- Report panel -->
      <div class="report-panel" *ngIf="showReport && report">
        <div class="report-group">
          <strong>Por Status</strong>
          <div *ngFor="let s of statusKeys">
            <span class="report-label">{{ s }}</span>
            <span class="report-bar" [style.width.px]="(report.byStatus[s] || 0) * 18">{{ report.byStatus[s] || 0 }}</span>
          </div>
        </div>
        <div class="report-group">
          <strong>Por Prioridade</strong>
          <div *ngFor="let p of priorityKeys">
            <span class="report-label">{{ p }}</span>
            <span class="report-bar report-bar--pri" [style.width.px]="(report.byPriority[p] || 0) * 18">{{ report.byPriority[p] || 0 }}</span>
          </div>
        </div>
      </div>

      <!-- Board columns -->
      <div class="board" *ngIf="!taskState.loading()">
        <div class="column" *ngFor="let col of columns">
          <div class="col-header" [class]="'col-header--' + col.key.toLowerCase()">
            <span>{{ col.label }}</span>
            <span class="col-count">{{ col.tasks().length }}</span>
            <button class="add-btn" (click)="openNewTaskForm(col.status)">+</button>
          </div>

          <div class="task-list">
            <div
              class="task-card"
              *ngFor="let t of col.tasks()"
              [class]="'priority--' + t.priority.toLowerCase()"
            >
              <div class="task-title">{{ t.title }}</div>
              <div class="task-desc" *ngIf="t.description">{{ t.description }}</div>
              <div class="task-meta">
                <span class="priority-badge priority-badge--{{ t.priority.toLowerCase() }}">{{ t.priority }}</span>
                <span class="assignee" *ngIf="t.assignee">{{ t.assignee.fullName }}</span>
              </div>
              <div class="task-footer">
                <span class="deadline" *ngIf="t.dueDate">📅 {{ t.dueDate | date:'dd/MM/yy' }}</span>
                <span class="assigned-to-me" *ngIf="t.assignee?.userId === auth.currentUser()?.userId">✔ minha</span>
              </div>
              <div class="task-actions">
                <button class="icon-btn" title="Histórico" (click)="viewHistory(t)">🕐</button>
                <button class="icon-btn" title="Editar" (click)="editTask(t)">✏️</button>
                <button class="icon-btn danger" title="Excluir" (click)="deleteTask(t)">🗑</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="loading" *ngIf="taskState.loading()">Carregando tarefas…</div>
    </div>

    <!-- Task form modal -->
    <app-task-form
      *ngIf="showTaskForm"
      [task]="editingTask"
      [members]="members"
      [defaultStatus]="formDefaultStatus"
      (saved)="onTaskSaved($event)"
      (cancel)="showTaskForm = false"
    ></app-task-form>

    <!-- History modal -->
    <app-task-history
      *ngIf="showHistory"
      [history]="currentHistory"
      (close)="showHistory = false"
    ></app-task-history>
  `,
  styles: [`
    .page        { max-width: 1300px; margin: 0 auto; padding: 1.5rem; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .header-right { display: flex; align-items: center; gap: .6rem; }
    .user-badge   { font-size: .8rem; background: #e8eaf6; color: #3f51b5; padding: .25rem .65rem; border-radius: 20px; }
    .btn-back     { padding: .4rem .8rem; background: #eee; border: none; border-radius: 6px; cursor: pointer; }
    .btn-outline-sm { padding: .35rem .8rem; background: transparent; border: 1px solid #3f51b5;
                      color: #3f51b5; border-radius: 6px; cursor: pointer; font-size: .82rem; }
    .filters      { display: flex; gap: .6rem; margin-bottom: 1rem; flex-wrap: wrap; }
    .search-input { padding: .5rem .8rem; border: 1px solid #ddd; border-radius: 6px; font-size: .9rem; flex: 1; min-width: 180px; }
    select        { padding: .5rem .7rem; border: 1px solid #ddd; border-radius: 6px; font-size: .85rem; }
    .btn-primary-sm { padding: .45rem 1rem; background: #3f51b5; color: #fff; border: none;
                      border-radius: 6px; cursor: pointer; font-size: .85rem; }

    .report-panel { background: #f5f5f5; border-radius: 10px; padding: 1rem 1.5rem;
                    margin-bottom: 1rem; display: flex; gap: 3rem; flex-wrap: wrap; }
    .report-group { display: flex; flex-direction: column; gap: .3rem; }
    .report-group strong { margin-bottom: .4rem; font-size: .85rem; color: #444; }
    .report-group > div  { display: flex; align-items: center; gap: .5rem; font-size: .82rem; }
    .report-label { width: 90px; color: #555; }
    .report-bar   { display: inline-block; height: 16px; background: #7986cb; border-radius: 3px;
                    min-width: 18px; text-align: center; color: #fff; font-size: .7rem; line-height: 16px; }
    .report-bar--pri { background: #ef9a9a; }

    .board        { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; align-items: start; }
    .column       { background: #f0f0f0; border-radius: 10px; overflow: hidden; }
    .col-header   { display: flex; align-items: center; padding: .75rem 1rem; font-weight: 600; font-size: .9rem; }
    .col-header--todo        { background: #e3f2fd; color: #1565c0; }
    .col-header--in_progress { background: #fff3e0; color: #e65100; }
    .col-header--done        { background: #e8f5e9; color: #2e7d32; }
    .col-count    { margin-left: .4rem; background: rgba(0,0,0,.12); border-radius: 20px;
                    padding: .1rem .45rem; font-size: .78rem; }
    .add-btn      { margin-left: auto; background: none; border: none; font-size: 1.2rem;
                    cursor: pointer; color: inherit; padding: 0 .25rem; }
    .task-list    { padding: .5rem; display: flex; flex-direction: column; gap: .5rem; min-height: 100px; }

    .task-card    { background: #fff; border-radius: 8px; padding: .85rem; box-shadow: 0 1px 4px rgba(0,0,0,.07);
                    border-left: 4px solid transparent; }
    .priority--critical { border-left-color: #c62828; }
    .priority--high     { border-left-color: #ef6c00; }
    .priority--medium   { border-left-color: #f9a825; }
    .priority--low      { border-left-color: #43a047; }
    .task-title   { font-weight: 600; font-size: .9rem; color: #222; margin-bottom: .3rem; }
    .task-desc    { font-size: .8rem; color: #777; margin-bottom: .4rem;
                    overflow: hidden; text-overflow: ellipsis; display: -webkit-box;
                    -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
    .task-meta    { display: flex; align-items: center; gap: .4rem; margin-bottom: .3rem; flex-wrap: wrap; }
    .priority-badge { font-size: .7rem; padding: .15rem .5rem; border-radius: 10px; font-weight: 600; }
    .priority-badge--critical { background: #ffebee; color: #c62828; }
    .priority-badge--high     { background: #fff3e0; color: #e65100; }
    .priority-badge--medium   { background: #fffde7; color: #f57f17; }
    .priority-badge--low      { background: #e8f5e9; color: #2e7d32; }
    .assignee     { font-size: .78rem; color: #666; background: #f5f5f5; padding: .15rem .5rem; border-radius: 10px; }
    .task-footer  { display: flex; justify-content: space-between; font-size: .75rem; color: #999; }
    .assigned-to-me { color: #3f51b5; font-weight: 600; }
    .task-actions { display: flex; gap: .3rem; margin-top: .5rem; justify-content: flex-end; }
    .icon-btn     { border: none; background: #f5f5f5; border-radius: 4px; cursor: pointer;
                    padding: .2rem .4rem; font-size: .8rem; }
    .icon-btn:hover { background: #e0e0e0; }
    .icon-btn.danger:hover { background: #ffebee; }

    .loading      { text-align: center; padding: 3rem; color: #999; }
  `]
})
export class TaskBoardComponent implements OnInit {
  projectId!: string;
  project: Project | null = null;
  members: ProjectMember[] = [];
  report: any = null;
  showReport   = false;
  showTaskForm = false;
  showHistory  = false;
  editingTask: Task | null = null;
  formDefaultStatus: TaskStatus = 'TODO';
  currentHistory: TaskHistory[] = [];
  searchQ      = '';
  filterPriority = '';
  filterAssignee = '';
  statusKeys   = ['TODO', 'IN_PROGRESS', 'DONE'];
  priorityKeys = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  private searchTimer: any;

  columns = [
    { key: 'TODO',        label: 'A FAZER',      status: 'TODO' as TaskStatus,        tasks: computed(() => this.taskState.todo()) },
    { key: 'IN_PROGRESS', label: 'EM ANDAMENTO', status: 'IN_PROGRESS' as TaskStatus, tasks: computed(() => this.taskState.inProgress()) },
    { key: 'DONE',        label: 'CONCLUÍDO',    status: 'DONE' as TaskStatus,        tasks: computed(() => this.taskState.done()) },
  ];

  constructor(
    readonly auth: AuthService,
    readonly taskState: TaskState,
    readonly router: Router,
    private route: ActivatedRoute,
    private projectService: ProjectService,
    private taskService: TaskService,
    private toast: ToastService
  ) {}

  ngOnInit() {
    this.projectId = this.route.snapshot.paramMap.get('pid')!;
    this.projectService.getById(this.projectId).subscribe(p => {
      this.project = p;
    });
    this.projectService.getMembers(this.projectId).subscribe(members => {
      this.members = members;
    });
    this.loadTasks();
    this.loadReport();
  }

  loadTasks() {
    this.taskState.setLoading(true);
    this.taskService.list(this.projectId, {
      priority:   (this.filterPriority as any) || undefined,
      assigneeId: this.filterAssignee || undefined,
      size: 100
    }).subscribe({
      next: (res: PageResponse<Task>) => {
        this.taskState.setTasks(res.content);
        this.checkAssignedToMe(res.content);
        this.taskState.setLoading(false);
      },
      error: () => this.taskState.setLoading(false)
    });
  }

  loadReport() {
    this.taskService.getReport(this.projectId).subscribe(r => this.report = r);
  }

  onSearch() {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      if (this.searchQ.trim().length >= 2) {
        this.taskService.search(this.projectId, this.searchQ).subscribe(tasks => {
          this.taskState.setTasks(tasks);
        });
      } else if (this.searchQ.trim().length === 0) {
        this.loadTasks();
      }
    }, 350);
  }

  private checkAssignedToMe(tasks: Task[]) {
    const me = this.auth.currentUser();
    if (!me) return;
    const justAssigned = tasks.filter(t =>
      t.assignee?.userId === me.userId &&
      (Date.now() - new Date(t.lastUpdateDate).getTime()) < 5000
    );
    justAssigned.forEach(t =>
      this.toast.info(`Tarefa "${t.title}" foi atribuída a você`)
    );
  }

  openNewTaskForm(status: TaskStatus) {
    this.editingTask = null;
    this.formDefaultStatus = status;
    this.showTaskForm = true;
  }

  editTask(task: Task) {
    this.editingTask = task;
    this.showTaskForm = true;
  }

  onTaskSaved(req: TaskRequest) {
    if (this.editingTask) {
      this.taskService.update(this.projectId, this.editingTask.taskId, req).subscribe({
        next: updated => {
          this.taskState.upsert(updated);
          this.showTaskForm = false;
          this.toast.success('Tarefa atualizada!');
          this.loadReport();
        }
      });
    } else {
      this.taskService.create(this.projectId, req).subscribe({
        next: created => {
          this.taskState.upsert(created);
          this.showTaskForm = false;
          this.toast.success('Tarefa criada!');
          this.loadReport();
        }
      });
    }
  }

  deleteTask(task: Task) {
    if (!confirm(`Excluir "${task.title}"?`)) return;
    this.taskService.delete(this.projectId, task.taskId).subscribe({
      next: () => {
        this.taskState.remove(task.taskId);
        this.toast.success('Tarefa excluída');
        this.loadReport();
      }
    });
  }

  viewHistory(task: Task) {
    this.taskService.getHistory(this.projectId, task.taskId).subscribe(h => {
      this.currentHistory = h;
      this.showHistory = true;
    });
  }
}
