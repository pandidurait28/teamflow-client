import { useEffect, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useVerifyEmail } from "@/features/auth/hooks";

type ViewState = "verifying" | "success" | "error";

const DEFAULT_ERROR = "This verification link is invalid or has expired.";

const tones = {
  verifying: { outer: "bg-surface-2", inner: "bg-surface-3", icon: "text-ink-muted" },
  success: { outer: "bg-success/5", inner: "bg-success/10", icon: "text-success" },
  error: { outer: "bg-danger/5", inner: "bg-danger/10", icon: "text-danger" },
} as const;

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [viewState, setViewState] = useState<ViewState>("verifying");
  const [errorMessage, setErrorMessage] = useState(DEFAULT_ERROR);

  const verifyEmailMutation = useVerifyEmail();
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    if (!token) {
      setViewState("error");
      setErrorMessage("This verification link is missing a token.");
      return;
    }

    verifyEmailMutation.mutate(token, {
      onSuccess: () => setViewState("success"),
      onError: (err) => {
        setViewState("error");
        setErrorMessage(err.message || DEFAULT_ERROR);
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const tone = tones[viewState];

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

      {/* aria-live so screen readers hear the move from verifying to verified or failed */}
      <main
        aria-live="polite"
        className="flex flex-1 flex-col items-center justify-center px-4 pb-24 text-center"
      >
        <div
          className={cn("flex size-24 items-center justify-center rounded-full", tone.outer)}
        >
          <div
            className={cn("flex size-16 items-center justify-center rounded-full", tone.inner)}
          >
            {viewState === "verifying" && (
              <Loader2
                className={cn("size-8 motion-safe:animate-spin", tone.icon)}
                strokeWidth={1.5}
              />
            )}
            {viewState === "success" && (
              <CheckCircle2 className={cn("size-8", tone.icon)} strokeWidth={1.5} />
            )}
            {viewState === "error" && (
              <XCircle className={cn("size-8", tone.icon)} strokeWidth={1.5} />
            )}
          </div>
        </div>

        <h1 className="mt-8 text-2xl font-semibold text-ink">
          {viewState === "verifying" && "Verifying your email"}
          {viewState === "success" && "Email verified"}
          {viewState === "error" && "Verification failed"}
        </h1>
        <p className="mt-2 max-w-sm text-base text-ink-muted">
          {viewState === "verifying" && "This only takes a moment."}
          {viewState === "success" && "You can now sign in to your account."}
          {viewState === "error" && errorMessage}
        </p>

        {viewState === "success" && (
          <Button asChild size="lg" className="mt-8 w-full max-w-xs">
            <Link to="/login">Go to sign in</Link>
          </Button>
        )}

        {viewState === "error" && (
          <div className="mt-8 flex w-full max-w-xs flex-col gap-2">
            <Button asChild size="lg" className="w-full">
              <Link to="/resend-verification">Request a new link</Link>
            </Button>
            <Button asChild variant="ghost" size="lg" className="w-full">
              <Link to="/login">Back to sign in</Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}