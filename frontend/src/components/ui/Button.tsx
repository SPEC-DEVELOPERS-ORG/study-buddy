"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import clsx from "clsx";
import type { VariantProp } from "./types";

export type ButtonIntent = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProp {
  intent?: ButtonIntent;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const intentClasses: Record<ButtonIntent, string> = {
  primary:
    "bg-[var(--sb-primary)] text-[var(--sb-primary-fg)] border-transparent hover:bg-[var(--sb-primary-hover)] active:bg-[var(--sb-primary-active)] shadow-[var(--sb-shadow-sm)]",
  secondary:
    "bg-[var(--sb-accent)] text-[var(--sb-accent-fg)] border-transparent hover:bg-[var(--sb-accent-hover)] shadow-[var(--sb-shadow-sm)]",
  outline:
    "bg-[var(--sb-surface)] text-[var(--sb-text)] border-[var(--sb-border)] hover:bg-[var(--sb-surface-muted)] hover:border-[var(--sb-border-strong)]",
  ghost:
    "bg-transparent text-[var(--sb-text)] border-transparent hover:bg-[var(--sb-surface-muted)]",
  danger:
    "bg-[var(--sb-danger)] text-[var(--sb-danger-fg)] border-transparent hover:bg-[var(--sb-danger-hover)] shadow-[var(--sb-shadow-sm)]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-[var(--sb-control-h-sm)] px-[var(--sb-space-3)] text-[length:var(--sb-font-size-sm)] gap-[var(--sb-space-1)]",
  md: "h-[var(--sb-control-h-md)] px-[var(--sb-space-4)] text-[length:var(--sb-font-size-sm)] gap-[var(--sb-space-2)]",
  lg: "h-[var(--sb-control-h-lg)] px-[var(--sb-space-6)] text-[length:var(--sb-font-size-base)] gap-[var(--sb-space-2)]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "default",
    intent = "primary",
    size = "md",
    loading = false,
    fullWidth = false,
    leftIcon,
    rightIcon,
    disabled,
    className,
    type = "button",
    children,
    ...props
  },
  ref,
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      data-variant={variant}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={clsx(
        "sb-focus-ring inline-flex items-center justify-center whitespace-nowrap select-none",
        "border-[length:var(--sb-border-w)] font-semibold",
        "transition-colors duration-150",
        variant === "kid"
          ? "rounded-[var(--sb-radius-lg)] active:translate-y-[1px]"
          : "rounded-[var(--sb-radius-md)]",
        "disabled:cursor-not-allowed disabled:opacity-60",
        intentClasses[intent],
        sizeClasses[size],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="sb-spin inline-block h-4 w-4 rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        leftIcon && <span className="inline-flex shrink-0 items-center">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && (
        <span className="inline-flex shrink-0 items-center">{rightIcon}</span>
      )}
    </button>
  );
});
