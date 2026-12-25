import { useNavigate } from "react-router";
import { useAppDispatch } from "@/app/hooks";
import { clearCredentials } from "@/features/auth/authSlice";
import { useLogout } from "@/features/auth/hooks";
import { queryClient } from "@/lib/query-client";

// sign out, then clear everything even if the request fails
export function useSignOut() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const logout = useLogout({
    onSettled: () => {
      dispatch(clearCredentials());
      queryClient.clear();
      navigate("/login", { replace: true });
    },
  });

  return { signOut: () => logout.mutate(), isSigningOut: logout.isPending };
}