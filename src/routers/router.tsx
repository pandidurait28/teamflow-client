import { createBrowserRouter, Navigate } from "react-router";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { VerifyEmailPage } from "@/pages/auth/VerifyEmailPage";
import { ResendVerificationPage } from "@/pages/auth/ResendVerificationPage";
import { ForgotPasswordPage } from "@/pages/auth/ForgotPasswordPage";
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage";
import { OnboardingPage } from "@/pages/onboarding/OnboardingPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { PlaceholderPage } from "@/pages/PlaceholderPage";
import { AcceptInvitePage } from "@/pages/invites/AcceptInvitePage";
import { MyInvitationsPage } from "@/pages/invites/MyInvitationsPage";
import { MembersPage } from "@/pages/members/MembersPage";
import { ProjectsPage } from "@/pages/projects/ProjectsPage";
import { ProjectBoardPage } from "@/pages/projects/ProjectBoardPage";
import { ProjectMembersPage } from "@/pages/projects/ProjectMembersPage";
import { ProjectSettingsPage } from "@/pages/projects/ProjectSettingsPage";
import { PublicOnlyRoute } from "./PublicOnlyRoute";
import { ProtectedRoute } from "./ProtectedRoute";
import { RequireWorkspace } from "./RequireWorkspace";
import { WorkspaceLayout } from "@/layouts/WorkspaceLayout";
import { ProjectLayout } from "@/layouts/ProjectLayout";
import { WorkspaceRedirect } from "./WorkspaceRedirect";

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
      { path: "/onboarding", element: <OnboardingPage /> },
      // invitations waiting for my email, checked before onboarding
      { path: "/invitations", element: <MyInvitationsPage /> },
      {
        // everything below needs at least one workspace
        element: <RequireWorkspace />,
        children: [
          // opens last used workspace
          { path: "/dashboard", element: <WorkspaceRedirect /> },
          {
            path: "/w/:slug",
            element: <WorkspaceLayout />,
            children: [
              { index: true, element: <Navigate to="dashboard" replace /> },
              { path: "dashboard", element: <DashboardPage />, handle: { title: "Dashboard" } },
              { path: "projects", element: <ProjectsPage />, handle: { title: "Projects" } },
              {
                path: "projects/:projectId",
                element: <ProjectLayout />,
                children: [
                  { index: true, element: <Navigate to="board" replace /> },
                  { path: "board", element: <ProjectBoardPage /> },
                  { path: "members", element: <ProjectMembersPage /> },
                  { path: "settings", element: <ProjectSettingsPage /> },
                ],
              },
              {
                path: "members",
                element: <MembersPage />,
                handle: { title: "Members" },
              },
              {
                path: "settings",
                element: <PlaceholderPage title="Settings" />,
                handle: { title: "Settings" },
              },
            ],
          },
        ],
      },
    ],
  },

  { path: "*", element: <Navigate to="/" replace /> },
]);