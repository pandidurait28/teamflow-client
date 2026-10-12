import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-colors duration-150 ease-out outline-none select-none focus-visible:ring-2 focus-visible:ring-primary-focus/50 disabled:cursor-not-allowed disabled:opacity-50 aria-busy:disabled:cursor-progress aria-busy:disabled:opacity-100 aria-invalid:border-danger aria-invalid:ring-2 aria-invalid:ring-danger/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Primary CTA: solid, one per view, never faded
        default: "bg-primary text-white not-disabled:hover:bg-primary-hover",
        // Secondary CTA: surface + hairline border + shadow-1
        outline:
          "border-hairline bg-surface-1 text-ink shadow-1 not-disabled:hover:border-hairline-strong not-disabled:hover:bg-surface-2 not-disabled:active:bg-surface-3 aria-expanded:bg-surface-2",
        secondary:
          "bg-surface-2 text-ink not-disabled:hover:bg-surface-3 not-disabled:active:bg-surface-3 aria-expanded:bg-surface-3",
        ghost:
          "text-ink not-disabled:hover:bg-surface-2 not-disabled:active:bg-surface-3 aria-expanded:bg-surface-2",
        destructive:
          "bg-danger/10 text-danger not-disabled:hover:bg-danger/20 not-disabled:active:bg-danger/30 focus-visible:border-danger/40 focus-visible:ring-danger/20",
        link: "text-primary underline-offset-4 not-disabled:hover:underline",
      },
      size: {
        // h-8 (32px) default, h-9 (36px) via size="lg" for full-width auth/form submit.
        // Every size grows to h-10 on coarse pointers; desktop values never change.
        default:
          "h-8 gap-2 px-3 pointer-coarse:h-10 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 px-2 text-xs pointer-coarse:h-10 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 px-2.5 text-xs pointer-coarse:h-10 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-2 px-4 pointer-coarse:h-10 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8 p-0 pointer-coarse:size-10",
        "icon-xs":
          "size-6 p-0 pointer-coarse:size-10 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 p-0 pointer-coarse:size-10",
        "icon-lg": "size-9 p-0 pointer-coarse:size-10",
      },
    },
    compoundVariants: [
      // Spec: link is `h-auto p-0`. Declared after size so it wins.
      {
        variant: "link",
        class: "h-auto p-0 pointer-coarse:h-auto",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** Shows a size-4 spinner, keeps the button's width, sets aria-busy. */
    loading?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"
  const showSpinner = loading && !asChild

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {showSpinner ? (
        <>
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center"
          >
            <Loader2
              className="size-4 motion-safe:animate-spin"
              strokeWidth={1.5}
            />
          </span>
          {/* Content stays in flow but hidden, so width never changes */}
          <span className="invisible inline-flex items-center gap-[inherit]">
            {children}
          </span>
        </>
      ) : (
        children
      )}
    </Comp>
  )
}

export { Button, buttonVariants }