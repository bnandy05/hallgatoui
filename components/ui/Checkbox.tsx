import type { ComponentProps, ReactNode } from "react";
import { Check } from "lucide-react";

export interface CheckboxProps extends Omit<ComponentProps<"input">, "type" | "children"> {
  /** Text next to the box. Without it the box stands alone and needs an `aria-label`. */
  label?: ReactNode;
  description?: ReactNode;
}

/** A drawn tick box: paper with a toner edge, filled with toner and a tick when checked. The native input sits on top, so keyboard, forms and screen readers behave as usual. */
export function Checkbox({ label, description, className = "", ...props }: CheckboxProps) {
  const box = (
    <span className={`check-target relative inline-grid shrink-0 place-items-center rounded-[var(--radius)] ${label ? "size-5" : "size-8 pointer-coarse:size-11"}`}>
      <input
        type="checkbox"
        className="peer absolute inset-0 z-[1] m-0 size-full cursor-pointer appearance-none opacity-0 disabled:cursor-default"
        {...props}
      />
      <span
        aria-hidden="true"
        className="check-face pointer-events-none flex size-[18px] items-center justify-center rounded-[var(--radius-slip)] border border-border-strong bg-card text-accent-ink shadow-[var(--shadow-inset)] transition-colors duration-150 peer-checked:border-accent peer-checked:bg-accent peer-hover:border-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-disabled:opacity-50 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
      >
        <Check className="size-3.5 transition-opacity duration-100" strokeWidth={3} />
      </span>
    </span>
  );
  if (!label) return <span className={`inline-flex shrink-0 ${className}`}>{box}</span>;
  return (
    <label className={`check-label flex min-h-9 cursor-pointer items-center gap-2.5 rounded-[var(--radius)] px-1.5 py-1.5 pointer-coarse:min-h-11 text-body text-foreground ${className}`}>
      {box}
      <span className="min-w-0">
        {label}
        {description && <span className="block text-fine text-muted">{description}</span>}
      </span>
    </label>
  );
}
