import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams, Link } from "react-router";
import { MailCheck, MailPlus } from "lucide-react";
import { toast } from "sonner";
import { TextField } from "@/components/fields/textfield";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resendVerificationSchema, type ResendVerificationInput } from "@/features/auth/schemas";
import { useResendVerification } from "@/features/auth/hooks";

export function ResendVerificationPage() {
  const [searchParams] = useSearchParams();
  const prefilledEmail = searchParams.get("email") ?? "";

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ResendVerificationInput>({
    resolver: zodResolver(resendVerificationSchema),
    defaultValues: { email: prefilledEmail },
  });

  const resendMutation = useResendVerification();
  const sent = resendMutation.isSuccess;

  const onSubmit = (data: ResendVerificationInput) =>
    resendMutation.mutate(data, {
      onError: (err) =>
        toast.error("Couldn't send the verification link", {
          description: err.message || "Check your connection and try again.",
        }),
    });

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="flex items-center justify-between px-6 py-6 sm:px-10">
        <Link
          to="/login"
          className="inline-flex rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-primary-focus/50"
        >
          <img src="/teamflow-full-logo.png" alt="TeamFlow" className="h-10 w-auto md:h-12" />
        </Link>
        <Button asChild variant="ghost">
          <Link to="/login">Sign in</Link>
        </Button>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-24">
        {/* aria-live so screen readers hear the switch to the "sent" state */}
        <div
          aria-live="polite"
          className="w-full max-w-md rounded-xl border border-hairline bg-surface-1 p-6 shadow-1 text-center"
        >
          <div
            className={cn(
              "flex size-12 items-center justify-center rounded-full mx-auto",
              sent ? "bg-success/10 text-success" : "bg-primary/10 text-primary"
            )}
          >
            {sent ? (
              <MailCheck className="size-6" strokeWidth={1.5} />
            ) : (
              <MailPlus className="size-6" strokeWidth={1.5} />
            )}
          </div>

          <h1 className="mt-4 text-xl font-medium text-ink">
            {sent ? "Check your email" : "Resend verification email"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {sent
              ? `If an unverified account exists for ${getValues("email")}, a new link is on its way.`
              : "Enter your email and we'll send a new link."}
          </p>

          <div className="mt-6">
            {sent ? (
              <div className="flex flex-col gap-2">
                <Button asChild variant="outline" size="lg" className="w-full">
                  <Link to="/login">Back to sign in</Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  className="w-full"
                  onClick={() => resendMutation.reset()}
                >
                  Use a different email
                </Button>
              </div>
            ) : (
              <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
                <TextField
                  label="Email"
                  type="email"
                  autoComplete="email"
                  autoFocus={!prefilledEmail}
                  error={errors.email?.message}
                  required
                  {...register("email")}
                />
                <Button
                  type="submit"
                  size="lg"
                  loading={resendMutation.isPending}
                  className="w-full"
                >
                  Send verification link
                </Button>
              </form>
            )}
          </div>

          <p className="mt-6 border-t border-hairline pt-4 text-xs text-ink-subtle">
            Didn't get an email? Check your spam folder first, then try again.
          </p>
        </div>
      </main>
    </div>
  );
}