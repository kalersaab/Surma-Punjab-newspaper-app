import { callApi } from '@/utils/apiutils';
import { auth } from '@/utils/endpoints/auth';
import type {
  AuthResponse,
  LoginCredentials,
  MeResponse,
  RegisterPayload,
} from '@/interfaces';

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
}

export const authService = new AuthService();
