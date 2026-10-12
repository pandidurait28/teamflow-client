import { axiosInstance } from "@/api/axiosInstance";
import type { PublicUser } from "@/features/auth/authSlice";
import type { AuthResponse, RefreshResponse, MessageResponse } from "@/features/auth/types";
import type {
  RegisterInput,
  LoginInput,
  ResendVerificationInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from "@/features/auth/schemas";

export async function registerUser(input: RegisterInput): Promise<MessageResponse> {
  const { confirmPassword: _confirmPassword, ...payload } = input;
  const response = await axiosInstance.post("/auth/register", payload);
  return response.data;
}

export async function loginUser(input: LoginInput): Promise<AuthResponse> {
  const response = await axiosInstance.post("/auth/login", input);
  return response.data;
}

export async function verifyEmail(token: string): Promise<MessageResponse> {
  const response = await axiosInstance.get("/auth/verify-email", { params: { token } });
  return response.data;
}

export async function resendVerificationEmail(input: ResendVerificationInput): Promise<MessageResponse> {
  const response = await axiosInstance.post("/auth/resend-verification", input);
  return response.data;
}

export async function forgotPassword(input: ForgotPasswordInput): Promise<MessageResponse> {
  const response = await axiosInstance.post("/auth/forgot-password", input);
  return response.data;
}

export async function resetPassword(input: ResetPasswordInput & { token: string }): Promise<MessageResponse> {
  const response = await axiosInstance.post("/auth/reset-password", input);
  return response.data;
}

export async function logoutUser(): Promise<MessageResponse> {
  const response = await axiosInstance.post("/auth/logout");
  return response.data;
}

export async function logoutAllDevices(): Promise<MessageResponse> {
  const response = await axiosInstance.post("/auth/logout-all");
  return response.data;
}

export async function refreshSession(): Promise<RefreshResponse> {
  const response = await axiosInstance.post("/auth/refresh");
  return response.data;
}

export async function getCurrentUser(): Promise<PublicUser> {
  const response = await axiosInstance.get("/auth/profile");
  return response.data;
}