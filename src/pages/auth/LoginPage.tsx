import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useLocation, Link } from "react-router";
import { toast } from "sonner";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { SsoButtons, type SsoProvider } from "@/features/auth/components/sso-buttons";
import { TextField } from "@/components/fields/textfield";
import { Button } from "@/components/ui/button";
import { loginSchema, type LoginInput } from "@/features/auth/schemas";
import { useLogin } from "@/features/auth/hooks";
import { useAppDispatch } from "@/app/hooks";
import { setCredentials } from "@/features/auth/authSlice";
import type { ApiClientError } from "@/api/axiosInstance";

const linkClass =
  "rounded-sm text-primary outline-none transition-colors duration-150 hover:text-primary-hover focus-visible:ring-2 focus-visible:ring-primary-focus/50";

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const fromState = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from;
  const from = fromState?.pathname ? `${fromState.pathname}${fromState.search ?? ""}` : "/dashboard";
  const prefillEmail = (location.state as { email?: string } | null)?.email ?? "";

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: { email: prefillEmail },
  });

  const loginMutation = useLogin();

  const onSubmit = (data: LoginInput) => {
    loginMutation.mutate(data, {
      onSuccess: (result) => {
        dispatch(setCredentials({ user: result.user, accessToken: result.accessToken }));
        navigate(from, { replace: true });
      },
      onError: (err: ApiClientError) => {
        if (err.code === "EMAIL_NOT_VERIFIED") {
          toast.error("Email not verified", {
            description: "Check your inbox, or request a new verification link.",
            action: {
              label: "Resend",
              onClick: () =>
                navigate(`/resend-verification?email=${encodeURIComponent(data.email)}`),
            },
          });
          return;
        }
        if (err.code === "INVALID_CREDENTIALS") {
          setError("password", { message: "Incorrect email or password. Check both and try again." });
          setFocus("password");
          return;
        }
        toast.error("Couldn't sign in", {
          description: err.message || "Check your connection and try again.",
        });
      },
    });
  };

  // Starts the OAuth flow on the backend. Change this path to match your API's SSO route.
  const handleSso = (provider: SsoProvider) => {
    window.location.href = `${import.meta.env.VITE_API_URL ?? ""}/auth/${provider}`;
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Continue to your TeamFlow workspace"
      footer={
        <>
          Don't have an account?{" "}
          <Link to="/register" className={linkClass}>
            Sign up
          </Link>
        </>
      }
    >
      <SsoButtons onSelect={handleSso} disabled={loginMutation.isPending} />

      <form className="mt-4 flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          autoFocus
          error={errors.email?.message}
          required
          {...register("email")}
        />

        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          required
          labelAction={
            <Link to="/forgot-password" className={`text-xs ${linkClass}`}>
              Forgot password?
            </Link>
          }
          {...register("password")}
        />

        <Button type="submit" size="lg" loading={loginMutation.isPending} className="w-full">
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
}