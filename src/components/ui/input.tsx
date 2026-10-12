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
        // Layout & shape: h-9 (36px), rounded-md (8px), px-3, no vertical padding
        "h-9 w-full min-w-0 rounded-md border px-3 py-0 text-sm transition-colors duration-150 ease-out outline-none",
        // Coarse pointers grow to h-10; desktop values never change
        "pointer-coarse:h-10",
        // Surface: matches cards/panels
        "border-hairline bg-surface-1 text-ink",
        "placeholder:text-ink-subtle",
        // Hover (no change when disabled)
        "not-disabled:hover:border-hairline-strong",
        // File input variant
        "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-ink",
        // Focus: 2px ring at primary-focus/50
        "focus-visible:border-hairline-strong focus-visible:ring-2 focus-visible:ring-primary-focus/50",
        // Disabled: opacity-50 + not-allowed, no hover change
        "disabled:cursor-not-allowed disabled:opacity-50",
        // Error (drive via aria-invalid). Hover and focus keep the danger color.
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