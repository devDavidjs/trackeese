import { cn } from "@/lib/utils"

interface SegmentedControlOption<T> {
  value: T
  label: string
}

interface SegmentedControlProps<T extends string | number> {
  options: ReadonlyArray<SegmentedControlOption<T>>
  value: T
  onChange: (value: T) => void
  className?: string
}

function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div className={cn("flex gap-2", className)}>
      {options.map((opt) => (
        <button
          key={String(opt.value)}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            "flex-1 py-2 rounded-lg border text-sm font-medium transition-colors",
            value === opt.value
              ? "bg-primary text-primary-foreground border-primary"
              : "hover:bg-muted border-border"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

export { SegmentedControl }
