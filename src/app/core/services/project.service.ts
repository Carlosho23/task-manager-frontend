import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AddMemberRequest, PageResponse, Project, ProjectMember, ProjectRequest } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private base = `${environment.apiUrl}/projects`;

  constructor(private http: HttpClient) {}

  list(page = 0, size = 20) {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<Project>>(this.base, { params });
  }

  getById(id: string) {
    return this.http.get<Project>(`${this.base}/${id}`);
  }

  create(req: ProjectRequest) {
    return this.http.post<Project>(this.base, req);
  }

  update(id: string, req: ProjectRequest) {
    return this.http.put<Project>(`${this.base}/${id}`, req);
  }

  delete(id: string) {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  getMembers(projectId: string) {
    return this.http.get<ProjectMember[]>(`${this.base}/${projectId}/members`);
  }

  addMember(projectId: string, req: AddMemberRequest) {
    return this.http.post<ProjectMember>(`${this.base}/${projectId}/members`, req);
  }

  removeMember(projectId: string, userId: string) {
    return this.http.delete<void>(`${this.base}/${projectId}/members/${userId}`);
  }
}
