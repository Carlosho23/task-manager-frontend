import { Injectable, signal, computed } from '@angular/core';
import { Task, TaskStatus } from '../core/models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskState {
  private _tasks   = signal<Task[]>([]);
  private _loading = signal(false);

  readonly tasks   = this._tasks.asReadonly();
  readonly loading = this._loading.asReadonly();

  readonly todo       = computed(() => this._tasks().filter(t => t.status === 'TODO'));
  readonly inProgress = computed(() => this._tasks().filter(t => t.status === 'IN_PROGRESS'));
  readonly done       = computed(() => this._tasks().filter(t => t.status === 'DONE'));

  setTasks(list: Task[])  { this._tasks.set(list); }
  setLoading(v: boolean)  { this._loading.set(v); }

  upsert(task: Task) {
    this._tasks.update(list => {
      const idx = list.findIndex(t => t.taskId === task.taskId);
      return idx >= 0
        ? list.map(t => t.taskId === task.taskId ? task : t)
        : [task, ...list];
    });
  }

  remove(id: string) {
    this._tasks.update(list => list.filter(t => t.taskId !== id));
  }

  updateStatus(id: string, status: TaskStatus) {
    this._tasks.update(list =>
      list.map(t => t.taskId === id ? { ...t, status } : t)
    );
  }
}
