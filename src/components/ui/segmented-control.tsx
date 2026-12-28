type SegmentedControlProps<Value extends string> = {
  label: string
  options: readonly { value: Value; label: string }[]
  value: Value
  onChange: (value: Value) => void
}

export const SegmentedControl = <Value extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) => (
  <fieldset className="flex h-control overflow-hidden rounded-control border border-mute bg-card">
    <legend className="sr-only">{label}</legend>
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className="px-4.5 font-bold -outline-offset-7! aria-pressed:bg-ink aria-pressed:text-bg aria-pressed:outline-bg! forced-colors:aria-pressed:bg-[Highlight]"
      >
        {option.label}
      </button>
    ))}
  </fieldset>
)
