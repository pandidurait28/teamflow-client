import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { getCurrentUser } from "@/features/auth/authApi";
import { setCredentials } from "@/features/auth/authSlice";

// reloads my memberships so my own permissions update after a role change
export function useRefreshAccess() {
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector((state) => state.auth.accessToken);

  return async () => {
    const user = await getCurrentUser();
    if (accessToken) dispatch(setCredentials({ user, accessToken }));
  };
}