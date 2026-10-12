import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { store } from "@/app/store";
import { setAccessToken, clearCredentials } from "@/features/auth/authSlice";
import type { RefreshResponse } from "@/features/auth/types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export class ApiClientError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields?: Record<string, string>
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  const accessToken = store.getState().auth.accessToken;
  if (accessToken) {
    config.headers.set("Authorization", `Bearer ${accessToken}`);
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<RefreshResponse>(`${API_BASE_URL}/auth/refresh`, undefined, { withCredentials: true })
      .then((res) => {
        store.dispatch(setAccessToken(res.data.accessToken));
        return res.data.accessToken;
      })
      .catch(() => {

        store.dispatch(clearCredentials());
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableConfig | undefined;

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        originalRequest.headers.set("Authorization", `Bearer ${newToken}`);
        return axiosInstance(originalRequest);
      }
    }

    const data = error.response?.data as
      | { error?: { code: string; message: string; fields?: Record<string, string> } }
      | undefined;

    return Promise.reject(
      new ApiClientError(
        error.response?.status ?? 0,
        data?.error?.code ?? "NETWORK_ERROR",
        data?.error?.message ?? error.message ?? "Something went wrong",
        data?.error?.fields
      )
    );
  }
);