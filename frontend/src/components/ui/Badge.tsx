import type { HTMLAttributes, ReactNode } from "react";
import clsx from "clsx";
import type { VariantProp } from "./types";

export type BadgeTone =
  | "neutral"
  | "primary"
  | "accent"
  | "success"
  | "warning"
  | "danger";

export type BadgeSize = "sm" | "md";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProp {
  tone?: BadgeTone;
  size?: BadgeSize;
  icon?: ReactNode;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral:
    "bg-[var(--sb-surface-muted)] text-[var(--sb-text-muted)] border-[var(--sb-border)]",
  primary:
    "bg-[var(--sb-primary-soft)] text-[var(--sb-primary-soft-fg)] border-[var(--sb-primary-soft-border)]",
  accent:
    "bg-[var(--sb-accent-soft)] text-[var(--sb-accent-soft-fg)] border-[var(--sb-accent-soft-border)]",
  success:
    "bg-[var(--sb-success-soft)] text-[var(--sb-success-soft-fg)] border-[var(--sb-success-border)]",
  warning:
    "bg-[var(--sb-warning-soft)] text-[var(--sb-warning-soft-fg)] border-[var(--sb-warning-border)]",
  danger:
    "bg-[var(--sb-danger-soft)] text-[var(--sb-danger-soft-fg)] border-[var(--sb-danger-border)]",
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: "px-[var(--sb-space-2)] py-0.5 text-[length:var(--sb-font-size-xs)]",
  md: "px-[var(--sb-space-3)] py-1 text-[length:var(--sb-font-size-xs)]",
};

export function Badge({
  variant = "default",
  tone = "neutral",
  size = "sm",
  icon,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      data-variant={variant}
      className={clsx(
        "inline-flex items-center gap-1 rounded-[var(--sb-radius-full)] border font-semibold whitespace-nowrap leading-[var(--sb-leading-tight)]",
        toneClasses[tone],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {icon && <span className="inline-flex shrink-0 items-center">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
