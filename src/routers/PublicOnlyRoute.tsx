import { Navigate, Outlet } from "react-router";
import { useAppSelector } from "@/app/hooks";
import { Spinner } from "@/components/ui/spinner";

export function PublicOnlyRoute() {
  const status = useAppSelector((state) => state.auth.status);

  if (status === "checking") {
    return <Spinner />;
  }

  if (status === "authenticated") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}