import * as React from "react"
import { cn } from "@/lib/utils"

type InputProps = Omit<React.ComponentProps<"input">, "size"> & {
  size?: "default" | "sm"
}

function Input({ className, type, size = "default", ...props }: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      data-size={size}
      className={cn(
        "h-9 w-full min-w-0 rounded-md border px-3 py-0 text-sm transition-colors duration-150 ease-out outline-none",
        "pointer-coarse:h-10",
        "border-hairline bg-surface-1 text-ink",
        "placeholder:text-ink-subtle",
        "not-disabled:hover:border-hairline-strong",
        "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-ink",
        "focus-visible:border-hairline-strong focus-visible:ring-2 focus-visible:ring-primary-focus/50",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-danger aria-invalid:ring-2 aria-invalid:ring-danger/20",
        "aria-invalid:not-disabled:hover:border-danger aria-invalid:focus-visible:border-danger aria-invalid:focus-visible:ring-danger/30",
        size === "sm" && "h-8",
        className
      )}
      {...props}
    />
  )
}

export { Input }
export type { InputProps }