import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { setAccessToken, setCredentials, clearCredentials } from "@/features/auth/authSlice";
import { refreshSession, getCurrentUser } from "@/features/auth/authApi";
import { Spinner } from "@/components/ui/spinner";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.auth.status);

  useEffect(() => {
    async function bootstrap() {
      try {
        const { accessToken } = await refreshSession();
        dispatch(setAccessToken(accessToken));

        const user = await getCurrentUser();
        dispatch(setCredentials({ user, accessToken }));
      } catch {
        dispatch(clearCredentials());
      }
    }

    bootstrap();
  }, [dispatch]);

  if (status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <Spinner className="size-6 text-ink-subtle" />
      </div>
    );
  }

  return <>{children}</>;
}