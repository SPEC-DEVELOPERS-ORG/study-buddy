"use client";

import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import clsx from "clsx";
import type { VariantProp } from "./types";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement>,
    VariantProp {
  label?: string;
  helperText?: string;
  error?: string;
  wrapperClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    variant = "default",
    label,
    helperText,
    error,
    id,
    rows = 4,
    required,
    disabled,
    className,
    wrapperClassName,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const errorId = `${textareaId}-error`;
  const helperId = `${textareaId}-helper`;
  const describedBy = [error ? errorId : null, helperText && !error ? helperId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div data-variant={variant} className={clsx("flex w-full flex-col gap-[var(--sb-space-1)]", wrapperClassName)}>
      {label && (
        <label
          htmlFor={textareaId}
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
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy || undefined}
        className={clsx(
          "sb-focus-ring w-full resize-y px-[var(--sb-space-3)] py-[var(--sb-space-2)]",
          "border-[length:var(--sb-border-w)] bg-[var(--sb-surface)] text-[var(--sb-text)]",
          "text-[length:var(--sb-font-size-sm)] leading-[var(--sb-leading-normal)]",
          "placeholder:text-[var(--sb-text-subtle)] transition-colors duration-150",
          "disabled:cursor-not-allowed disabled:bg-[var(--sb-surface-muted)] disabled:opacity-70",
          variant === "kid"
            ? "rounded-[var(--sb-radius-md)]"
            : "rounded-[var(--sb-radius-sm)]",
          error
            ? "border-[var(--sb-danger)]"
            : "border-[var(--sb-border)] hover:border-[var(--sb-border-strong)]",
          className,
        )}
        {...props}
      />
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
