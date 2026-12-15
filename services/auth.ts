import { callApi } from '@/utils/apiutils';
import { auth } from '@/utils/endpoints/auth';

export interface LoginCredentials extends Record<string, unknown> {
  email: string;
  password: string;
}

export interface RegisterPayload extends Record<string, unknown> {
  name: string;
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface AuthResponse {
  success: boolean;
  accessToken?: string;
  refreshToken?: string;
  user?: AuthUser;
  message?: string;
}

export interface MeResponse {
  success: boolean;
  user?: AuthUser & { createdAt?: string };
  message?: string;
}

export class AuthService {
  public login = (
    credentials: LoginCredentials,
    fetchProps?: RequestInit
  ): Promise<AuthResponse> =>
    callApi<AuthResponse>({
      uriEndPoint: auth.login.v1,
      body: credentials,
      fetchProps,
    });

  public register = (
    payload: RegisterPayload,
    fetchProps?: RequestInit
  ): Promise<AuthResponse> =>
    callApi<AuthResponse>({
      uriEndPoint: auth.register.v1,
      body: payload,
      fetchProps,
    });

  public logout = (fetchProps?: RequestInit): Promise<{ success: boolean }> =>
    callApi<{ success: boolean }>({
      uriEndPoint: auth.logout.v1,
      fetchProps,
    });

  public me = (fetchProps?: RequestInit): Promise<MeResponse> =>
    callApi<MeResponse>({
      uriEndPoint: auth.me.v1,
      fetchProps,
    });

  public storeTokens = (accessToken: string, refreshToken: string): void => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
    }
  };

  public clearTokens = (): void => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  };

  public getAccessToken = (): string | null => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('accessToken');
    }
    return null;
  };

  public isAuthenticated = (): boolean => {
    return this.getAccessToken() !== null;
  };
}

export const authService = new AuthService();
