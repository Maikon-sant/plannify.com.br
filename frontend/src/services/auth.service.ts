import api from "@/lib/api";
import { AuthToken, User } from "@/types";

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export const authService = {
  async register(data: RegisterData): Promise<AuthToken> {
    const res = await api.post<AuthToken>("/auth/register", data);
    return res.data;
  },

  async login(data: LoginData): Promise<AuthToken> {
    const res = await api.post<AuthToken>("/auth/login", data);
    return res.data;
  },

  async me(): Promise<User> {
    const res = await api.get<User>("/auth/me");
    return res.data;
  },

  saveSession(token: AuthToken): void {
    localStorage.setItem("plannify_token", token.access_token);
    localStorage.setItem("plannify_user", JSON.stringify(token.user));
  },

  clearSession(): void {
    localStorage.removeItem("plannify_token");
    localStorage.removeItem("plannify_user");
  },

  getToken(): string | null {
    return localStorage.getItem("plannify_token");
  },

  getUser(): User | null {
    const raw = localStorage.getItem("plannify_user");
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};
