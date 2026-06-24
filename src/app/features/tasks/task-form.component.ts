import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Task, TaskPriority, TaskStatus } from '../../core/models/task.model';
import { ProjectMember } from '../../core/models/project.model';

@Component({
  selector: 'app-task-form',
  template: `
    <div class="overlay" (click)="cancel.emit()">
      <div class="modal" (click)="$event.stopPropagation()">
        <h3>{{ task ? 'Editar Tarefa' : 'Nova Tarefa' }}</h3>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="field">
            <label>Título *</label>
            <input formControlName="title" placeholder="Título da tarefa" />
          </div>

          <div class="field">
            <label>Descrição</label>
            <textarea formControlName="description" rows="3" placeholder="Detalhes…"></textarea>
          </div>

          <div class="row">
            <div class="field">
              <label>Status</label>
              <select formControlName="status">
                <option value="TODO">A FAZER</option>
                <option value="IN_PROGRESS">EM ANDAMENTO</option>
                <option value="DONE">CONCLUÍDO</option>
              </select>
            </div>
            <div class="field">
              <label>Prioridade</label>
              <select formControlName="priority">
                <option value="LOW">BAIXA</option>
                <option value="MEDIUM">MÉDIA</option>
                <option value="HIGH">ALTA</option>
                <option value="CRITICAL">CRÍTICA</option>
              </select>
            </div>
          </div>

          <div class="row">
            <div class="field">
              <label>Responsável</label>
              <select formControlName="assigneeId">
                <option value="">— nenhum —</option>
                <option *ngFor="let m of members" [value]="m.user.userId">{{ m.user.fullName }}</option>
              </select>
            </div>
            <div class="field">
              <label>Prazo</label>
              <input formControlName="dueDate" type="date" />
            </div>
          </div>

          <div class="actions">
            <button type="button" class="btn-outline" (click)="cancel.emit()">Cancelar</button>
            <button type="submit" [disabled]="form.invalid || saving" class="btn-primary">
              {{ saving ? 'Salvando…' : (task ? 'Salvar alterações' : 'Criar tarefa') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .overlay  { position: fixed; inset: 0; background: rgba(0,0,0,.45); display: flex;
                align-items: center; justify-content: center; z-index: 1000; }
    .modal    { background: #fff; border-radius: 12px; padding: 1.75rem; width: 520px;
                max-width: 95vw; max-height: 90vh; overflow-y: auto; }
    h3        { margin: 0 0 1.25rem; color: #1a237e; }
    .field    { display: flex; flex-direction: column; gap: .3rem; margin-bottom: .9rem; }
    label     { font-size: .82rem; font-weight: 500; color: #555; }
    input, select, textarea { padding: .55rem .75rem; border: 1px solid #ddd; border-radius: 6px;
                              font-size: .9rem; width: 100%; box-sizing: border-box; }
    .row      { display: grid; grid-template-columns: 1fr 1fr; gap: .75rem; }
    .actions  { display: flex; justify-content: flex-end; gap: .75rem; margin-top: 1rem; }
    .btn-primary { padding: .55rem 1.2rem; background: #3f51b5; color: #fff; border: none;
                   border-radius: 6px; cursor: pointer; }
    .btn-primary:disabled { opacity: .6; }
    .btn-outline { padding: .5rem 1.1rem; background: transparent; color: #555;
                   border: 1px solid #ccc; border-radius: 6px; cursor: pointer; }
  `]
})
export class TaskFormComponent implements OnInit {
  @Input() task: Task | null = null;
  @Input() members: ProjectMember[] = [];
  @Input() defaultStatus: TaskStatus = 'TODO';
  @Output() saved  = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  saving = false;

  form = this.fb.group({
    title:       ['', Validators.required],
    description: [''],
    status:      ['TODO' as TaskStatus],
    priority:    ['MEDIUM' as TaskPriority],
    assigneeId:  [null as string | null],
    dueDate:     [null as string | null]
  });

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    if (this.task) {
      this.form.patchValue({
        title:       this.task.title,
        description: this.task.description,
        status:      this.task.status,
        priority:    this.task.priority,
        assigneeId:  this.task.assignee?.userId ?? null,
        dueDate:     this.task.dueDate?.substring(0, 10) ?? null
      });
    } else {
      this.form.patchValue({ status: this.defaultStatus });
    }
  }

  submit() {
    if (this.form.invalid) return;
    const v = this.form.value;
    this.saved.emit({
      title:       v.title,
      description: v.description ?? '',
      status:      v.status,
      priority:    v.priority,
      assigneeId:  v.assigneeId || null,
      dueDate:     v.dueDate ? `${v.dueDate}T00:00:00` : null
    });
  }
}
