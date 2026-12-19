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
  });
}

export const useSignup = () => {
  return useMutation<AuthResponse, Error, RegisterPayload>({
    mutationFn: (payload) => authService.register(payload),
  });
}
