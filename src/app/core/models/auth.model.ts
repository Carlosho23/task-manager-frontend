export interface RegisterRequest {
  username: string;
  fullName: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  userId: string;
  username: string;
  fullName: string;
}
