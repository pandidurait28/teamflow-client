import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"

interface TextareaFieldProps extends React.ComponentProps<"textarea"> {
    label?: string
    error?: string
}

// label + textarea, same API as TextField
function TextareaField({
    label,
    required,
    name,
    error,
    className,
    id,
    rows = 3,
    ...props
}: TextareaFieldProps) {
    const autoId = React.useId()
    const fieldId = id ?? name ?? autoId
    const errorId = error ? `${fieldId}-error` : undefined

    return (
        <div className="flex flex-col gap-1.5">
            {label && (
                <Label htmlFor={fieldId} className="gap-0.5">
                    {label}
                    {required && (
                        <span aria-hidden="true" className="text-danger">
                            *
                        </span>
                    )}
                </Label>
            )}

            <textarea
                id={fieldId}
                name={name}
                rows={rows}
                required={required}
                aria-invalid={!!error}
                aria-describedby={errorId}
                className={cn(
                    "w-full min-w-0 resize-none rounded-md border border-hairline bg-surface-1 px-3 py-2 text-sm text-ink transition-colors duration-150 ease-out outline-none placeholder:text-ink-subtle",
                    "not-disabled:hover:border-hairline-strong focus-visible:border-hairline-strong focus-visible:ring-2 focus-visible:ring-primary-focus/50",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    "aria-invalid:border-danger aria-invalid:ring-2 aria-invalid:ring-danger/20",
                    className
                )}
                {...props}
            />

            {error && (
                <p id={errorId} className="text-xs text-danger">
                    {error}
                </p>
            )}
        </div>
    )
}

export { TextareaField }
export type { TextareaFieldProps }
