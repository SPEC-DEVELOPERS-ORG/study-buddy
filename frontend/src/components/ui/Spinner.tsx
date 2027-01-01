import clsx from "clsx";
import type { VariantProp } from "./types";

export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps extends VariantProp {
  size?: SpinnerSize;
  label?: string;
  className?: string;
}

const sizeClasses: Record<SpinnerSize, string> = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-[2.5px]",
  lg: "h-9 w-9 border-[3px]",
};

export function Spinner({
  variant = "default",
  size = "md",
  label = "Loading",
  className,
}: SpinnerProps) {
  return (
    <span
      data-variant={variant}
      role="status"
      aria-label={label}
      className={clsx("inline-flex items-center justify-center", className)}
    >
      <span
        aria-hidden="true"
        className={clsx(
          "sb-spin inline-block rounded-full border-[var(--sb-primary)] border-t-transparent",
          sizeClasses[size],
        )}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}
