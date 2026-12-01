import { callApi } from "@/utils/apiutils";
import { auth } from "@/utils/endpoints/auth";

export interface LoginCredentials extends Record<string, unknown> {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  accessToken?: string;
  refreshToken?: string;
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  message?: string;
}

export class AuthService {
  /**
   * Authenticate user with email and password
   */
  public login = (
    credentials: LoginCredentials,
    fetchProps?: RequestInit
  ): Promise<LoginResponse> =>
    callApi<LoginResponse>({
      uriEndPoint: auth.login.v1,
      body: credentials,
      fetchProps,
    });

  /**
   * Store authentication tokens in localStorage
   */
  public storeTokens = (accessToken: string, refreshToken: string): void => {
    if (typeof window !== "undefined") {
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);
    }
  };

  /**
   * Remove authentication tokens from localStorage
   */
  public clearTokens = (): void => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
    }
  };

  /**
   * Get stored access token
   */
  public getAccessToken = (): string | null => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("accessToken");
    }
    return null;
  };

  /**
   * Check if user is authenticated
   */
  public isAuthenticated = (): boolean => {
    return this.getAccessToken() !== null;
  };
}

export const authService = new AuthService();
