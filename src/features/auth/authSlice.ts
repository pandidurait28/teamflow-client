import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { WorkspaceMembership } from "@/features/workspace/types";

export type PublicUser = {
  userId: string;
  email: string;
  firstName: string;
  lastName?: string;
  avatarUrl?: string;
  themePreference: string;
  // undefined = not loaded yet (e.g. login response without it)
  memberships?: WorkspaceMembership[];
};

type AuthStatus = "checking" | "authenticated" | "unauthenticated";

interface AuthState {
  user: PublicUser | null;
  accessToken: string | null;
  status: AuthStatus;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  status: "checking",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ user: PublicUser; accessToken: string }>) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.status = "authenticated";
    },
    setAccessToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload;
      state.status = "authenticated";
    },
    clearCredentials(state) {
      state.user = null;
      state.accessToken = null;
      state.status = "unauthenticated";
    },
    // add workspace (after create or accept invite)
    addMembership(state, action: PayloadAction<WorkspaceMembership>) {
      if (!state.user) return;
      const others = (state.user.memberships ?? []).filter(
        (m) => m.workspaceId !== action.payload.workspaceId
      );
      state.user.memberships = [...others, action.payload];
    },
    // replace workspace after settings change
    updateMembership(state, action: PayloadAction<WorkspaceMembership>) {
      if (!state.user?.memberships) return;
      state.user.memberships = state.user.memberships.map((m) =>
        m.workspaceId === action.payload.workspaceId ? action.payload : m
      );
    },
    // remove workspace (after leave)
    removeMembership(state, action: PayloadAction<string>) {
      if (!state.user?.memberships) return;
      state.user.memberships = state.user.memberships.filter(
        (m) => m.workspaceId !== action.payload
      );
    },
  },
});

export const {
  setCredentials,
  setAccessToken,
  clearCredentials,
  addMembership,
  updateMembership,
  removeMembership,
} = authSlice.actions;
export default authSlice.reducer;