import type { ComponentType } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { VerifyEmailPage } from "@/pages/auth/VerifyEmailPage";
import { ResendVerificationPage } from "@/pages/auth/ResendVerificationPage";
import { ForgotPasswordPage } from "@/pages/auth/ForgotPasswordPage";
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage";
import { AcceptInvitePage } from "@/pages/invites/AcceptInvitePage";
import { PublicOnlyRoute } from "./PublicOnlyRoute";
import { ProtectedRoute } from "./ProtectedRoute";
import { RequireWorkspace } from "./RequireWorkspace";
import { WorkspaceLayout } from "@/layouts/WorkspaceLayout";
import { ProjectLayout } from "@/layouts/ProjectLayout";
import { WorkspaceRedirect } from "./WorkspaceRedirect";

// pages load on first visit, so the sign in screen doesn't download the whole app
function page<M extends Record<string, unknown>>(load: () => Promise<M>, name: keyof M & string) {
  return async () => ({ Component: (await load())[name] as ComponentType });
}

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
  { path: "/invites/accept", element: <AcceptInvitePage /> },
  {
    element: <ProtectedRoute />,
    children: [
      // create workspace (also reachable by users who already have one)
      { path: "/onboarding", lazy: page(() => import("@/pages/onboarding/OnboardingPage"), "OnboardingPage") },
      // invitations waiting for my email, checked before onboarding
      { path: "/invitations", lazy: page(() => import("@/pages/invites/MyInvitationsPage"), "MyInvitationsPage") },
      {
        // everything below needs at least one workspace
        element: <RequireWorkspace />,
        children: [
          { path: "/dashboard", element: <WorkspaceRedirect /> },
          {
            path: "/w/:slug",
            element: <WorkspaceLayout />,
            children: [
              { index: true, element: <Navigate to="dashboard" replace /> },
              { path: "dashboard", lazy: page(() => import("@/pages/DashboardPage"), "DashboardPage"), handle: { title: "Dashboard" } },
              { path: "my-tasks", lazy: page(() => import("@/pages/tasks/MyTasksPage"), "MyTasksPage"), handle: { title: "My tasks" } },
              { path: "projects", lazy: page(() => import("@/pages/projects/ProjectsPage"), "ProjectsPage"), handle: { title: "Projects" } },
              {
                path: "projects/:projectId",
                element: <ProjectLayout />,
                children: [
                  { index: true, element: <Navigate to="board" replace /> },
                  { path: "board", lazy: page(() => import("@/pages/projects/ProjectBoardPage"), "ProjectBoardPage") },
                  { path: "backlog", lazy: page(() => import("@/pages/projects/ProjectBacklogPage"), "ProjectBacklogPage") },
                  { path: "list", lazy: page(() => import("@/pages/projects/ProjectListPage"), "ProjectListPage") },
                  { path: "members", lazy: page(() => import("@/pages/projects/ProjectMembersPage"), "ProjectMembersPage") },
                  { path: "settings", lazy: page(() => import("@/pages/projects/ProjectSettingsPage"), "ProjectSettingsPage") },
                ],
              },
              {
                path: "members",
                lazy: page(() => import("@/pages/members/MembersPage"), "MembersPage"),
                handle: { title: "Members" },
              },
              {
                path: "settings",
                lazy: page(() => import("@/pages/settings/SettingsLayout"), "SettingsLayout"),
                handle: { title: "Settings" },
                children: [
                  { index: true, element: <Navigate to="general" replace /> },
                  { path: "general", lazy: page(() => import("@/pages/settings/GeneralSettingsPage"), "GeneralSettingsPage"), handle: { title: "General" } },
                  { path: "roles", lazy: page(() => import("@/pages/settings/RolesPage"), "RolesPage"), handle: { title: "Roles" } },
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  { path: "*", element: <Navigate to="/" replace /> },
]);