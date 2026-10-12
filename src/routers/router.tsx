import { createBrowserRouter, Navigate } from "react-router";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { VerifyEmailPage } from "@/pages/auth/VerifyEmailPage";
import { ResendVerificationPage } from "@/pages/auth/ResendVerificationPage";
import { ForgotPasswordPage } from "@/pages/auth/ForgotPasswordPage";
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage";
import { PublicOnlyRoute } from "./PublicOnlyRoute";
import { ProtectedRoute } from "./ProtectedRoute";

export const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/login" replace /> },
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
      { path: "/reset-password", element: <ResetPasswordPage /> },
      { path: "/resend-verification", element: <ResendVerificationPage /> },
    ],
  },
  
  { path: "/verify-email", element: <VerifyEmailPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      //   { path: "/dashboard", element: <DashboardPage /> },
      //   { path: "/projects", element: <ProjectsPage /> },
      //   { path: "/tasks", element: <MyTasksPage /> },
    ],
  },
 
  { path: "*", element: <Navigate to="/" replace /> },
]);