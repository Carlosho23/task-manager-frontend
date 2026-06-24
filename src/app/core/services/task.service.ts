import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  PageResponse, Task, TaskFilter,
  TaskHistory, TaskReport, TaskRequest
} from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private base(pid: string) {
    return `${environment.apiUrl}/projects/${pid}/tasks`;
  }

  constructor(private http: HttpClient) {}

  list(projectId: string, filter: TaskFilter = {}) {
    let params = new HttpParams();
    if (filter.status)     params = params.set('status',     filter.status);
    if (filter.priority)   params = params.set('priority',   filter.priority);
    if (filter.assigneeId) params = params.set('assigneeId', filter.assigneeId);
    params = params.set('page',    filter.page    ?? 0);
    params = params.set('size',    filter.size    ?? 50);
    params = params.set('sortBy',  filter.sortBy  ?? 'creationDate');
    params = params.set('sortDir', filter.sortDir ?? 'desc');
    return this.http.get<PageResponse<Task>>(this.base(projectId), { params });
  }

  search(projectId: string, q: string) {
    const params = new HttpParams().set('q', q);
    return this.http.get<Task[]>(`${this.base(projectId)}/search`, { params });
  }

  getById(projectId: string, taskId: string) {
    return this.http.get<Task>(`${this.base(projectId)}/${taskId}`);
  }

  create(projectId: string, req: TaskRequest) {
    return this.http.post<Task>(this.base(projectId), req);
  }

  update(projectId: string, taskId: string, req: TaskRequest) {
    return this.http.put<Task>(`${this.base(projectId)}/${taskId}`, req);
  }

  delete(projectId: string, taskId: string) {
    return this.http.delete<void>(`${this.base(projectId)}/${taskId}`);
  }

  getReport(projectId: string) {
    return this.http.get<TaskReport>(`${this.base(projectId)}/report`);
  }

  getHistory(projectId: string, taskId: string) {
    return this.http.get<TaskHistory[]>(`${this.base(projectId)}/${taskId}/history`);
  }
}
