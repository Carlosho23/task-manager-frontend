import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TaskHistory } from '../../core/models/task.model';

@Component({
  selector: 'app-task-history',
  template: `
    <div class="overlay" (click)="close.emit()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Histórico de Alterações</h3>
          <button class="close-btn" (click)="close.emit()">✕</button>
        </div>

        <div class="empty" *ngIf="history.length === 0">Nenhuma alteração registrada ainda.</div>

        <div class="history-list">
          <div class="entry" *ngFor="let h of history">
            <div class="entry-header">
              <span class="field-name">{{ h.fieldName }}</span>
              <span class="changed-by">por {{ h.changedBy?.fullName || '—' }}</span>
              <span class="changed-at">{{ h.changedAt | date:'dd/MM/yy HH:mm' }}</span>
            </div>
            <div class="entry-diff">
              <span class="old-val">{{ h.oldValue || '—' }}</span>
              <span class="arrow">→</span>
              <span class="new-val">{{ h.newValue || '—' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .overlay      { position: fixed; inset: 0; background: rgba(0,0,0,.45); display: flex;
                    align-items: center; justify-content: center; z-index: 1100; }
    .modal        { background: #fff; border-radius: 12px; padding: 1.5rem; width: 500px;
                    max-width: 95vw; max-height: 80vh; overflow-y: auto; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    h3            { margin: 0; color: #1a237e; }
    .close-btn    { border: none; background: none; font-size: 1.1rem; cursor: pointer; color: #999; }
    .entry        { border-left: 3px solid #9fa8da; padding: .5rem .75rem; margin-bottom: .75rem; background: #f9f9ff; border-radius: 0 6px 6px 0; }
    .entry-header { display: flex; gap: .5rem; align-items: center; margin-bottom: .3rem; flex-wrap: wrap; }
    .field-name   { font-weight: 600; font-size: .82rem; text-transform: uppercase; color: #3f51b5; }
    .changed-by   { font-size: .8rem; color: #555; flex: 1; }
    .changed-at   { font-size: .78rem; color: #999; }
    .entry-diff   { display: flex; align-items: center; gap: .5rem; font-size: .88rem; }
    .old-val      { color: #c62828; text-decoration: line-through; max-width: 160px; overflow: hidden; text-overflow: ellipsis; }
    .arrow        { color: #999; }
    .new-val      { color: #2e7d32; max-width: 160px; overflow: hidden; text-overflow: ellipsis; }
    .empty        { text-align: center; padding: 2rem; color: #999; }
  `]
})
export class TaskHistoryComponent {
  @Input() history: TaskHistory[] = [];
  @Output() close = new EventEmitter<void>();
}
