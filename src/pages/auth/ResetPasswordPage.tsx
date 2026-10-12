import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams, useNavigate, Link } from "react-router";
import { toast } from "sonner";
import { ArrowLeft, LockKeyhole, XCircle } from "lucide-react";
import { TextField } from "@/components/fields/textfield";
import { Button } from "@/components/ui/button";
import { resetPasswordSchema, type ResetPasswordInput } from "@/features/auth/schemas";
import { useResetPassword } from "@/features/auth/hooks";

const backLinkClass =
  "inline-flex items-center gap-1.5 rounded-sm text-sm text-ink-muted outline-none transition-colors duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-focus/50";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema) });

  const resetPasswordMutation = useResetPassword();

  const onSubmit = (data: ResetPasswordInput) => {
    if (!token) return;
    resetPasswordMutation.mutate(
      { ...data, token },
      {
        onSuccess: () => {
          toast.success("Password reset", {
            description: "Sign in with your new password.",
          });
          navigate("/login");
        },
        onError: (err) =>
          toast.error("Couldn't reset your password", {
            description: err.message || "The link may have expired. Request a new one.",
          }),
      }
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="px-6 py-6 sm:px-10">
        <Link
          to="/login"
          className="inline-flex rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-primary-focus/50"
        >
          <img src="/teamflow-full-logo.png" alt="TeamFlow" className="h-10 w-auto md:h-12" />
        </Link>
      </header>

      {!token ? (
        <main className="flex flex-1 flex-col items-center justify-center px-4 pb-24 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
            <XCircle className="size-6" strokeWidth={1.5} />
          </div>
          <h1 className="mt-6 text-2xl font-semibold text-ink">Invalid link</h1>
          <p className="mt-2 max-w-sm text-base text-ink-muted">
            This password reset link is missing a token. Request a new one to continue.
          </p>
          <Button asChild size="lg" className="mt-8 w-full max-w-xs">
            <Link to="/forgot-password">Request a new link</Link>
          </Button>
          <Link to="/login" className={`mt-6 ${backLinkClass}`}>
            <ArrowLeft className="size-4" strokeWidth={1.5} />
            Back to sign in
          </Link>
        </main>
      ) : (
        <main className="flex flex-1 items-center justify-center px-4 pb-24">
          <div className="grid w-full max-w-3xl overflow-hidden rounded-xl border border-hairline bg-surface-1 shadow-1 md:grid-cols-5">
            {/* Left: context */}
            <div className="flex flex-col justify-between gap-8 border-b border-hairline bg-surface-2 p-6 md:col-span-2 md:border-r md:border-b-0">
              <div>
                <div className="flex size-12 items-center justify-center rounded-xl border border-hairline bg-surface-1 shadow-1">
                  <LockKeyhole className="size-6 text-ink" strokeWidth={1.5} />
                </div>
                <h1 className="mt-4 text-xl font-medium text-ink">Set a new password</h1>
                <p className="mt-1 text-sm text-ink-muted">
                  This will sign you out of all other devices.
                </p>
              </div>
              <p className="text-xs text-ink-subtle">
                Use a password you don't use anywhere else.
              </p>
            </div>

            {/* Right: form */}
            <div className="flex flex-col p-6 md:col-span-3">
              <form
                className="flex flex-col gap-4"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
              >
                <TextField
                  label="New password"
                  type="password"
                  autoComplete="new-password"
                  autoFocus
                  error={errors.password?.message}
                  required
                  {...register("password")}
                />
                <TextField
                  label="Confirm new password"
                  type="password"
                  autoComplete="new-password"
                  error={errors.confirmPassword?.message}
                  required
                  {...register("confirmPassword")}
                />
                <Button
                  type="submit"
                  size="lg"
                  loading={resetPasswordMutation.isPending}
                  className="w-full"
                >
                  Reset password
                </Button>
              </form>

              <Link to="/login" className={`mt-6 self-center ${backLinkClass}`}>
                <ArrowLeft className="size-4" strokeWidth={1.5} />
                Back to sign in
              </Link>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}