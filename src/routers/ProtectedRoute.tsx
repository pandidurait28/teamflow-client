import { Navigate, Outlet, useLocation } from "react-router";
import { useAppSelector } from "@/app/hooks";
import { Spinner } from "@/components/ui/spinner"; 


export function ProtectedRoute() {
  const status = useAppSelector((state) => state.auth.status);
  const location = useLocation();

  if (status === "checking") {
    return <Spinner />;
  }

  if (status === "unauthenticated") {
    // Preserve where they were headed, so login can redirect back after success.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}