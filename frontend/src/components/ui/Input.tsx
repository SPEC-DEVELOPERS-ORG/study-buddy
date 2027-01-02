"use client";

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import clsx from "clsx";
import type { VariantProp } from "./types";

export interface InputProps
  extends InputHTMLAttributes<HTMLInputElement>,
    VariantProp {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    variant = "default",
    label,
    helperText,
    error,
    leftIcon,
    rightElement,
    id,
    className,
    wrapperClassName,
    required,
    disabled,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;
  const describedBy = [error ? errorId : null, helperText && !error ? helperId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div data-variant={variant} className={clsx("flex w-full flex-col gap-[var(--sb-space-1)]", wrapperClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-[length:var(--sb-font-size-sm)] font-semibold text-[var(--sb-text)]"
        >
          {label}
          {required && (
            <span aria-hidden="true" className="ml-1 text-[var(--sb-danger)]">
              *
            </span>
          )}
        </label>
      )}
      <div className="relative flex w-full items-center">
        {leftIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[var(--sb-space-3)] inline-flex items-center text-[var(--sb-text-subtle)]"
          >
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy || undefined}
          className={clsx(
            "sb-focus-ring h-[var(--sb-control-h-md)] w-full",
            "border-[length:var(--sb-border-w)] bg-[var(--sb-surface)] text-[var(--sb-text)]",
            "text-[length:var(--sb-font-size-sm)] placeholder:text-[var(--sb-text-subtle)]",
            "transition-colors duration-150",
            "disabled:cursor-not-allowed disabled:bg-[var(--sb-surface-muted)] disabled:opacity-70",
            variant === "kid"
              ? "rounded-[var(--sb-radius-md)]"
              : "rounded-[var(--sb-radius-sm)]",
            error
              ? "border-[var(--sb-danger)]"
              : "border-[var(--sb-border)] hover:border-[var(--sb-border-strong)]",
            leftIcon ? "pl-10" : "pl-[var(--sb-space-3)]",
            rightElement ? "pr-11" : "pr-[var(--sb-space-3)]",
            className,
          )}
          {...props}
        />
        {rightElement && (
          <span className="absolute right-[var(--sb-space-2)] inline-flex items-center">
            {rightElement}
          </span>
        )}
      </div>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-[length:var(--sb-font-size-xs)] font-medium text-[var(--sb-danger)]"
        >
          {error}
        </p>
      ) : (
        helperText && (
          <p
            id={helperId}
            className="text-[length:var(--sb-font-size-xs)] text-[var(--sb-text-muted)]"
          >
            {helperText}
          </p>
        )
      )}
    </div>
  );
});
