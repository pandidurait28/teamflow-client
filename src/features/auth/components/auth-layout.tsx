import * as React from "react"
import { Link } from "react-router"

interface AuthLayoutProps {
  title: string
  subtitle?: string
  /** Status icon (check email, error, verifying). Replaces the logo on status screens. */
  icon?: React.ReactNode
  footer?: React.ReactNode
  children?: React.ReactNode
}

// The ONE shell for every auth screen. Pages pass title, subtitle, footer and
// the form as children. They never restyle the shell or build their own.
export function AuthLayout({ title, subtitle, icon, footer, children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen bg-surface-1 lg:grid-cols-2">
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            {icon ? (
              <div className="flex size-10 items-center justify-center rounded-lg border border-hairline bg-surface-2">
                {icon}
              </div>
            ) : (
              // The PNG has ~10% built-in margin, so -ml-1 lines the visible icon up with the title
              <Link
                to="/login"
                className="-ml-1 inline-flex rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary-focus/50"
              >
                <img
                  src="/teamflow-icon-logo.png"
                  alt="TeamFlow"
                  className="size-10 object-contain"
                />
              </Link>
            )}

            <h1 className="mt-6 text-xl font-medium text-ink">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}

            {children}

            {footer && (
              <div className="mt-6 border-t border-hairline pt-6 text-sm text-ink-muted">
                {footer}
              </div>
            )}
          </div>
        </main>

        <footer className="text-xs text-ink-subtle">
          © {new Date().getFullYear()} TeamFlow
        </footer>
      </div>

      {/* Decorative panel. Same on every auth screen. Stays in view while the form scrolls. */}
      <aside
        aria-hidden="true"
        className="pointer-events-none hidden select-none lg:sticky lg:top-0 lg:block lg:h-screen lg:p-3"
      >
        <div className="relative isolate h-full overflow-hidden rounded-xl bg-primary">
          <div className="absolute inset-0 -scale-x-100 bg-[url('/auth-bg.png')] bg-cover bg-right bg-no-repeat" />

          <div className="relative max-w-md p-10">
            <p className="text-display-lg font-medium text-white">
              Every deal in one clear view
            </p>
            <p className="mt-4 text-base text-white/90">
              Contacts, companies and pipeline in one workspace, so your whole team knows what
              happens next.
            </p>
          </div>
        </div>
      </aside>
    </div>
  )
}