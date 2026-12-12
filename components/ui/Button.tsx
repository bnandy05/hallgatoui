import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export interface ButtonClassesOptions {
  variant?: Variant;
  size?: Size;
  className?: string;
}

// Primary is toner black on paper; secondary is a paper slip; danger is the red pin's ink.
const variantClasses: Record<Variant, string> = {
  primary:
    "bg-accent border border-accent font-semibold text-accent-ink shadow-[var(--shadow-press)] hover:bg-accent-hover active:translate-y-px",
  secondary:
    "bg-card border border-border text-foreground shadow-[var(--shadow-hairline)] hover:border-border-strong hover:shadow-[var(--shadow-paper)] active:translate-y-px",
  ghost: "border border-transparent bg-transparent text-foreground hover:bg-wash/[0.05]",
  danger:
    "bg-danger border border-danger font-semibold text-accent-ink hover:bg-danger-hover active:translate-y-px focus-visible:outline-danger",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-8 text-small px-3 gap-1.5",
  md: "h-10 text-body px-4 gap-2",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className = "",
}: ButtonClassesOptions = {}): string {
  return `action-button inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-[var(--radius)] font-medium transition-[background-color,border-color,box-shadow,transform] duration-150 ease-[var(--ease-out)] disabled:pointer-events-none disabled:border-border disabled:bg-inset disabled:text-muted-dim disabled:shadow-none ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonProps) {
  return <button className={buttonClasses({ variant, size, className })} {...props} />;
}
