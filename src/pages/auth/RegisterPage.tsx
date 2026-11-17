import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useLocation, Link } from "react-router";
import { toast } from "sonner";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { SsoButtons, type SsoProvider } from "@/features/auth/components/sso-buttons";
import { TextField } from "@/components/fields/textfield";
import { Button } from "@/components/ui/button";
import { registerSchema, type RegisterInput } from "@/features/auth/schemas";
import { useRegister } from "@/features/auth/hooks";
import type { ApiClientError } from "@/api/axiosInstance";

const linkClass =
  "rounded-sm text-primary outline-none transition-colors duration-150 hover:text-primary-hover focus-visible:ring-2 focus-visible:ring-primary-focus/50";

export function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const prefillEmail = (location.state as { email?: string } | null)?.email ?? "";
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
    defaultValues: { email: prefillEmail },
  });

  const registerMutation = useRegister();

  const onSubmit = (data: RegisterInput) => {
    registerMutation.mutate(data, {
      onSuccess: () => {
        toast.success("Account created", {
          description: "Check your email to verify it.",
        });
        navigate("/login", { state: { email: data.email } });
      },
      onError: (err: ApiClientError) => {
        if (err.code === "EMAIL_ALREADY_EXISTS") {
          setError("email", {
            message: "An account with this email already exists. Try signing in.",
          });
          setFocus("email");
          return;
        }
        toast.error("Couldn't create your account", {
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
      title="Create your account"
      subtitle="Fill in your details below to get started."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className={linkClass}>
            Sign in
          </Link>
        </>
      }
    >
      <SsoButtons onSelect={handleSso} disabled={registerMutation.isPending} />

      <form className="mt-4 flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="First name"
            type="text"
            autoComplete="given-name"
            autoFocus
            error={errors.firstName?.message}
            required
            {...register("firstName")}
          />
          <TextField
            label="Last name"
            type="text"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register("lastName")}
          />
        </div>

        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          required
          {...register("email")}
        />

        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          required
          {...register("password")}
        />

        <TextField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          required
          {...register("confirmPassword")}
        />

        <Button type="submit" size="lg" loading={registerMutation.isPending} className="w-full">
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}