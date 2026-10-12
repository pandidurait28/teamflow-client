import * as React from "react"
import { Eye, EyeOff } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface TextFieldProps
  extends Omit<React.ComponentProps<"input">, "type" | "size"> {
  label?: string
  type?: "text" | "email" | "password" | "number"
  size?: "default" | "sm"
  error?: string
  labelAction?: React.ReactNode
}

function TextField({
  label,
  labelAction,
  required,
  name,
  type = "text",
  error,
  className,
  id,
  ...props
}: TextFieldProps) {
  const autoId = React.useId()
  const [showPassword, setShowPassword] = React.useState(false)
  const fieldId = id ?? name ?? autoId
  const errorId = error ? `${fieldId}-error` : undefined
  const isPassword = type === "password"

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor={fieldId} className="gap-0.5">
            {label}
            {required && (
              <span aria-hidden="true" className="text-danger">
                *
              </span>
            )}
          </Label>
          {labelAction}
        </div>
      )}

      <div className="relative">
        <Input
          id={fieldId}
          name={name}
          required={required}
          type={isPassword ? (showPassword ? "text" : "password") : type}
          aria-invalid={!!error}
          aria-describedby={errorId}
          className={cn(
            isPassword && "pr-9",
            type === "number" && "tabular-nums",
            className
          )}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label="Show password"
            aria-pressed={showPassword}
            className="absolute top-1/2 right-1 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-ink-subtle transition-colors duration-150 outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-focus/50"
          >
            {showPassword ? (
              <EyeOff className="size-4" strokeWidth={1.5} />
            ) : (
              <Eye className="size-4" strokeWidth={1.5} />
            )}
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export { TextField }
export type { TextFieldProps }