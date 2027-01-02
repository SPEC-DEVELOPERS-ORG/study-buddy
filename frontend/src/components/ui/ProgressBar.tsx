import clsx from "clsx";
import type { VariantProp } from "./types";

export type ProgressTone = "primary" | "accent" | "success" | "warning" | "danger";
export type ProgressSize = "sm" | "md" | "lg";

export interface ProgressBarProps extends VariantProp {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  tone?: ProgressTone;
  size?: ProgressSize;
  className?: string;
}

const toneClasses: Record<ProgressTone, string> = {
  primary: "bg-[var(--sb-primary)]",
  accent: "bg-[var(--sb-accent)]",
  success: "bg-[var(--sb-success)]",
  warning: "bg-[var(--sb-warning)]",
  danger: "bg-[var(--sb-danger)]",
};

const sizeClasses: Record<ProgressSize, string> = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
};

export function ProgressBar({
  variant = "default",
  value,
  max = 100,
  label,
  showValue = false,
  tone = "primary",
  size = "md",
  className,
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100;
  const clampedValue = Math.min(Math.max(value, 0), safeMax);
  const percent = Math.round((clampedValue / safeMax) * 100);

  return (
    <div
      data-variant={variant}
      className={clsx("flex w-full flex-col gap-[var(--sb-space-1)]", className)}
    >
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-[var(--sb-space-2)] text-[length:var(--sb-font-size-xs)] font-semibold">
          {label ? (
            <span className="text-[var(--sb-text)]">{label}</span>
          ) : (
            <span />
          )}
          {showValue && (
            <span className="tabular-nums text-[var(--sb-text-muted)]">{percent}%</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label ?? "Progress"}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clampedValue}
        className={clsx(
          "w-full overflow-hidden rounded-[var(--sb-radius-full)] bg-[var(--sb-surface-muted)]",
          variant === "kid" ? "h-4 border-[length:var(--sb-border-w)] border-[var(--sb-border-subtle)]" : sizeClasses[size],
        )}
      >
        <div
          style={{ width: `${percent}%` }}
          className={clsx(
            "h-full rounded-[var(--sb-radius-full)] transition-[width] duration-300 ease-out",
            toneClasses[tone],
          )}
        />
      </div>
    </div>
  );
}
