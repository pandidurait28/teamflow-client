import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router";
import { ArrowLeft, KeyRound, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { TextField } from "@/components/fields/textfield";
import { Button } from "@/components/ui/button";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/features/auth/schemas";
import { useForgotPassword } from "@/features/auth/hooks";

export function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  const forgotPasswordMutation = useForgotPassword();
  const sent = forgotPasswordMutation.isSuccess;

  const onSubmit = (data: ForgotPasswordInput) =>
    forgotPasswordMutation.mutate(data, {
      onError: (err) =>
        toast.error("Couldn't send the reset link", {
          description: err.message || "Check your connection and try again.",
        }),
    });

  return (
    <div className="flex min-h-screen flex-col bg-surface-1">
      <header className="px-6 py-6 sm:px-10">
        <Link
          to="/login"
          className="inline-flex rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-primary-focus/50"
        >
          <img src="/teamflow-full-logo.png" alt="TeamFlow" className="h-10 w-auto md:h-12" />
        </Link>
      </header>

      {/* aria-live so screen readers hear the switch to the "sent" state */}
      <main
        aria-live="polite"
        className="flex flex-1 flex-col items-center justify-center px-4 pb-24 text-center"
      >
        <div className="flex size-12 items-center justify-center rounded-xl border border-hairline bg-surface-1 shadow-1">
          {sent ? (
            <MailCheck className="size-6 text-success" strokeWidth={1.5} />
          ) : (
            <KeyRound className="size-6 text-ink" strokeWidth={1.5} />
          )}
        </div>

        <h1 className="mt-6 text-2xl font-semibold text-ink">
          {sent ? "Check your email" : "Forgot your password?"}
        </h1>
        <p className="mt-2 max-w-sm text-base text-ink-muted">
          {sent
            ? `If an account exists for ${getValues("email")}, a reset link is on its way. Check your spam folder too.`
            : "No worries, we'll send you reset instructions."}
        </p>

        <div className="mt-8 w-full max-w-sm text-left">
          {sent ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              onClick={() => forgotPasswordMutation.reset()}
            >
              Use a different email
            </Button>
          ) : (
            <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
              <TextField
                label="Email"
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                autoFocus
                error={errors.email?.message}
                required
                {...register("email")}
              />
              <Button
                type="submit"
                size="lg"
                loading={forgotPasswordMutation.isPending}
                className="w-full"
              >
                Send reset link
              </Button>
            </form>
          )}
        </div>

        <Link
          to="/login"
          className="mt-8 inline-flex items-center gap-1.5 rounded-sm text-sm text-ink-muted outline-none transition-colors duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-focus/50"
        >
          <ArrowLeft className="size-4" strokeWidth={1.5} />
          Back to sign in
        </Link>
      </main>
    </div>
  );
}