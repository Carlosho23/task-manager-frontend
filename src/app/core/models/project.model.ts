export interface ProjectMemberUser {
  userId: string;
  fullName: string;
  email: string;
  username: string;
}

export interface ProjectMember {
  user: ProjectMemberUser;
  role: 'ADMIN' | 'MEMBER';
}

export interface ProjectOwner {
  userId: string;
  fullName: string;
}

export interface Project {
  projectId: string;
  name: string;
  description: string;
  owner: ProjectOwner;
  creationDate: string;
  lastUpdateDate: string;
}

export interface ProjectRequest {
  name: string;
  description: string;
}

export interface AddMemberRequest {
  userId: string;
  role: 'ADMIN' | 'MEMBER';
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
