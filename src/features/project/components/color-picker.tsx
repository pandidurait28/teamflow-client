import { cn } from "@/lib/utils";

interface ColorPickerProps {
  label: string;
  colors: string[];
  value: string;
  onChange: (color: string) => void;
}

// row of color dots, used for labels and columns
export function ColorPicker({ label, colors, value, onChange }: ColorPickerProps) {
  return (
    <div role="radiogroup" aria-label={label} className="flex items-center gap-2">
      {colors.map((color) => (
        <button
          key={color}
          type="button"
          role="radio"
          aria-checked={color === value}
          aria-label={`Color ${color}`}
          onClick={() => onChange(color)}
          className={cn(
            "size-5 rounded-full outline-none transition-shadow duration-150 focus-visible:ring-2 focus-visible:ring-primary-focus/50",
            color === value && "ring-2 ring-ink ring-offset-2 ring-offset-surface-1"
          )}
          style={{ backgroundColor: color }}
        />
      ))}
    </div>
  );
}
