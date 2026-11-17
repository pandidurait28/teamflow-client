import { useEffect } from "react";
import { Navigate, Outlet } from "react-router";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { setCredentials } from "@/features/auth/authSlice";
import { getCurrentUser } from "@/features/auth/authApi";

// goes inside ProtectedRoute, sends users with no workspace to onboarding
export function RequireWorkspace() {
    const dispatch = useAppDispatch();
    const user = useAppSelector((state) => state.auth.user);
    const accessToken = useAppSelector((state) => state.auth.accessToken);
    const memberships = user?.memberships;

    // login response may not carry memberships, load the profile once
    useEffect(() => {
        if (user && accessToken && memberships === undefined) {
            getCurrentUser()
                .then((fresh) => dispatch(setCredentials({ user: fresh, accessToken })))
                .catch(() => undefined);
        }
    }, [user, accessToken, memberships, dispatch]);

    // still loading memberships
    if (memberships === undefined) {
        return <div className="min-h-screen bg-canvas" />;
    }

    if (memberships.length === 0) {
        return <Navigate to="/invitations" replace />;
    }

    return <Outlet />;
}