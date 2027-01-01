"use client";

import { useId, type ReactNode } from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import clsx from "clsx";
import { CheckIcon } from "./icons";
import type { VariantProp } from "./types";

export interface CheckboxProps extends VariantProp {
  label?: ReactNode;
  description?: string;
  error?: string;
  checked?: CheckboxPrimitive.CheckedState;
  defaultChecked?: CheckboxPrimitive.CheckedState;
  onCheckedChange?: (checked: CheckboxPrimitive.CheckedState) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  id?: string;
  className?: string;
}

export function Checkbox({
  variant = "default",
  label,
  description,
  error,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  required,
  name,
  value,
  id,
  className,
}: CheckboxProps) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;
  const descId = `${checkboxId}-desc`;
  const errorId = `${checkboxId}-error`;
  const describedBy = [error ? errorId : null, description ? descId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div data-variant={variant} className={clsx("flex flex-col gap-[var(--sb-space-1)]", className)}>
      <div className="flex items-start gap-[var(--sb-space-2)]">
        <CheckboxPrimitive.Root
          id={checkboxId}
          checked={checked}
          defaultChecked={defaultChecked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
          required={required}
          name={name}
          value={value}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy || undefined}
          className={clsx(
            "sb-focus-ring mt-0.5 flex shrink-0 items-center justify-center",
            "border-[length:var(--sb-border-w)] bg-[var(--sb-surface)] text-[var(--sb-primary-fg)]",
            "transition-colors duration-150",
            "data-[state=checked]:border-[var(--sb-primary)] data-[state=checked]:bg-[var(--sb-primary)]",
            "data-[state=indeterminate]:border-[var(--sb-primary)] data-[state=indeterminate]:bg-[var(--sb-primary)]",
            "disabled:cursor-not-allowed disabled:opacity-60",
            variant === "kid"
              ? "h-6 w-6 rounded-[var(--sb-radius-xs)]"
              : "h-5 w-5 rounded-[var(--sb-radius-xs)]",
            error
              ? "border-[var(--sb-danger)]"
              : "border-[var(--sb-border-strong)]",
          )}
        >
          <CheckboxPrimitive.Indicator className="flex items-center justify-center">
            <CheckIcon width={variant === "kid" ? 16 : 14} height={variant === "kid" ? 16 : 14} strokeWidth={2.75} />
          </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
        {(label || description) && (
          <div className="flex flex-col">
            {label && (
              <label
                htmlFor={checkboxId}
                className={clsx(
                  "cursor-pointer select-none font-medium text-[var(--sb-text)]",
                  "text-[length:var(--sb-font-size-sm)] leading-[var(--sb-leading-snug)]",
                  disabled && "cursor-not-allowed opacity-60",
                )}
              >
                {label}
                {required && (
                  <span aria-hidden="true" className="ml-1 text-[var(--sb-danger)]">
                    *
                  </span>
                )}
              </label>
            )}
            {description && (
              <p
                id={descId}
                className="text-[length:var(--sb-font-size-xs)] text-[var(--sb-text-muted)]"
              >
                {description}
              </p>
            )}
          </div>
        )}
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-[length:var(--sb-font-size-xs)] font-medium text-[var(--sb-danger)]"
        >
          {error}
        </p>
      )}
    </div>
  );
}
