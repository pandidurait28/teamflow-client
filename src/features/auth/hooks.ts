import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import {
  registerUser,
  loginUser,
  verifyEmail,
  resendVerificationEmail,
  forgotPassword,
  resetPassword,
  logoutUser,
  logoutAllDevices,
} from "@/features/auth/authApi";
import type { AuthResponse, MessageResponse } from "@/features/auth/types";
import type {
  RegisterInput,
  LoginInput,
  ResendVerificationInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from "@/features/auth/schemas";
import type { ApiClientError } from "@/api/axiosInstance";

export function useRegister(options?: UseMutationOptions<MessageResponse, ApiClientError, RegisterInput>) {
  return useMutation({ mutationFn: registerUser, ...options });
}

export function useLogin(options?: UseMutationOptions<AuthResponse, ApiClientError, LoginInput>) {
  return useMutation({ mutationFn: loginUser, ...options });
}

export function useVerifyEmail(options?: UseMutationOptions<MessageResponse, ApiClientError, string>) {
  return useMutation({ mutationFn: verifyEmail, ...options });
}

export function useResendVerification(
  options?: UseMutationOptions<MessageResponse, ApiClientError, ResendVerificationInput>
) {
  return useMutation({ mutationFn: resendVerificationEmail, ...options });
}

export function useForgotPassword(
  options?: UseMutationOptions<MessageResponse, ApiClientError, ForgotPasswordInput>
) {
  return useMutation({ mutationFn: forgotPassword, ...options });
}

export function useResetPassword(
  options?: UseMutationOptions<MessageResponse, ApiClientError, ResetPasswordInput & { token: string }>
) {
  return useMutation({ mutationFn: resetPassword, ...options });
}

export function useLogout(options?: UseMutationOptions<MessageResponse, ApiClientError, void>) {
  return useMutation({ mutationFn: logoutUser, ...options });
}

export function useLogoutAllDevices(options?: UseMutationOptions<MessageResponse, ApiClientError, void>) {
  return useMutation({ mutationFn: logoutAllDevices, ...options });
}