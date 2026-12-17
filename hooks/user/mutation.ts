'use client';

import { useMutation } from '@tanstack/react-query';
import { authService } from '@/services/auth';
import type {
  AuthResponse,
  LoginCredentials,
  RegisterPayload,
} from '@/interfaces';

export const useLogin = () => {
  return useMutation<AuthResponse, Error, LoginCredentials>({
    mutationFn: (credentials) => authService.login(credentials),
    onSuccess: (response) => {
      if (response.success && response.accessToken && response.refreshToken) {
        authService.storeTokens(response.accessToken, response.refreshToken);
      }
    },
  });
}

export const useSignup = () => {
  return useMutation<AuthResponse, Error, RegisterPayload>({
    mutationFn: (payload) => authService.register(payload),
    onSuccess: (response) => {
      if (response.success && response.accessToken && response.refreshToken) {
        authService.storeTokens(response.accessToken, response.refreshToken);
      }
    },
  });
}
