import { useId, type ReactNode } from "react";

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

/** A labelled on/off switch: a toner track when on, a paper-edge outline when off. */
export function Switch({ checked, onChange, label, description, disabled = false }: SwitchProps) {
  const id = useId();
  return (
    <label htmlFor={id} className={`-mx-2 flex min-h-11 items-center justify-between gap-4 rounded-[var(--radius)] px-2 py-3 ${disabled ? "cursor-not-allowed" : "cursor-pointer hover:bg-wash/[0.04]"}`}>
      <span className="min-w-0">
        <span className="block text-body font-medium text-heading">{label}</span>
        {description && <span className="mt-0.5 block text-small text-muted">{description}</span>}
      </span>
      <SwitchTrack id={id} checked={checked} onChange={onChange} disabled={disabled} />
    </label>
  );
}

/** The bare switch, for when the label lives elsewhere (a section heading): pass `aria-label` or an `id` a label points to. */
export function SwitchTrack({
  checked,
  onChange,
  disabled = false,
  id,
  className = "",
  "aria-label": ariaLabel,
  "aria-describedby": describedBy,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full border transition-colors duration-150 disabled:opacity-50 ${
        checked ? "border-accent bg-accent" : "border-border-strong bg-inset"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute h-[18px] w-[18px] rounded-full bg-card shadow-[var(--shadow-knob)] transition-transform duration-200 ease-[var(--ease-out-expo)] ${
          checked ? "translate-x-[18px]" : "translate-x-[2px]"
        }`}
      />
    </button>
  );
}
