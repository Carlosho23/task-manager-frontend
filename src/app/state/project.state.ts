import { Injectable, signal, computed } from '@angular/core';
import { Project } from '../core/models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectState {
  private _projects = signal<Project[]>([]);
  private _selected = signal<Project | null>(null);
  private _loading  = signal(false);

  readonly projects = this._projects.asReadonly();
  readonly selected = this._selected.asReadonly();
  readonly loading  = this._loading.asReadonly();
  readonly total    = computed(() => this._projects().length);

  setProjects(list: Project[])   { this._projects.set(list); }
  setSelected(p: Project | null) { this._selected.set(p); }
  setLoading(v: boolean)         { this._loading.set(v); }

  upsert(project: Project) {
    this._projects.update(list => {
      const idx = list.findIndex(p => p.projectId === project.projectId);
      return idx >= 0
        ? list.map(p => p.projectId === project.projectId ? project : p)
        : [project, ...list];
    });
  }

  remove(id: string) {
    this._projects.update(list => list.filter(p => p.projectId !== id));
  }
}
