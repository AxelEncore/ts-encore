import { apiRequest } from "@/lib/queryClient";

export interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "manager" | "user";
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export const authApi = {
  async login(credentials: LoginCredentials): Promise<{ user: User }> {
    const response = await apiRequest("POST", "/api/auth/login", credentials);
    return response.json();
  },

  async register(data: RegisterData): Promise<{ user: User }> {
    const response = await apiRequest("POST", "/api/auth/register", data);
    return response.json();
  },

  async logout(): Promise<void> {
    await apiRequest("POST", "/api/auth/logout");
  },

  async getCurrentUser(): Promise<{ user: User }> {
    const response = await apiRequest("GET", "/api/auth/me");
    return response.json();
  },
};
