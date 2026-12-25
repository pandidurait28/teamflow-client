import { cn } from "@/lib/utils"

interface InlineTextProps {
  value: string
  label: string
  maxLength: number
  disabled?: boolean
  onSave: (value: string) => void
  className?: string
}

// text that turns into a field when clicked, saves on Enter or blur, wraps when long
function InlineText({ value, label, maxLength, disabled, onSave, className }: InlineTextProps) {
  if (disabled) return <span className={cn("block px-2 py-1 break-words", className)}>{value}</span>

  return (
    <textarea
      // the key resets the field when the saved value changes
      key={value}
      rows={1}
      aria-label={label}
      defaultValue={value}
      maxLength={maxLength}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault()
          e.currentTarget.blur()
        }
      }}
      onBlur={(e) => {
        const next = e.target.value.replace(/\s+/g, " ").trim()
        if (!next || next === value) {
          e.target.value = value
          return
        }
        onSave(next)
      }}
      className={cn(
        "block field-sizing-content w-full resize-none rounded-md border border-transparent bg-transparent px-2 py-1 outline-none transition-colors duration-150",
        "hover:border-hairline focus-visible:border-hairline-strong focus-visible:ring-2 focus-visible:ring-primary-focus/50",
        className
      )}
    />
  )
}

export { InlineText }
