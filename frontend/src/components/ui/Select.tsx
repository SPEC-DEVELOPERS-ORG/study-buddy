"use client";

import { useId } from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import clsx from "clsx";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "./icons";
import type { VariantProp } from "./types";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends VariantProp {
  label?: string;
  helperText?: string;
  error?: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  className?: string;
  wrapperClassName?: string;
}

export function Select({
  variant = "default",
  label,
  helperText,
  error,
  placeholder = "Select an option",
  options,
  value,
  defaultValue,
  onValueChange,
  disabled,
  required,
  name,
  id,
  className,
  wrapperClassName,
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const labelId = `${selectId}-label`;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;
  const describedBy = [error ? errorId : null, helperText && !error ? helperId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div data-variant={variant} className={clsx("flex w-full flex-col gap-[var(--sb-space-1)]", wrapperClassName)}>
      {label && (
        <label
          id={labelId}
          htmlFor={selectId}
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
      <SelectPrimitive.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
        required={required}
        name={name}
      >
        <SelectPrimitive.Trigger
          id={selectId}
          aria-labelledby={label ? labelId : undefined}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy || undefined}
          className={clsx(
            "sb-focus-ring inline-flex h-[var(--sb-control-h-md)] w-full items-center justify-between gap-[var(--sb-space-2)]",
            "border-[length:var(--sb-border-w)] bg-[var(--sb-surface)] px-[var(--sb-space-3)]",
            "text-left text-[length:var(--sb-font-size-sm)] text-[var(--sb-text)]",
            "data-[placeholder]:text-[var(--sb-text-subtle)]",
            "transition-colors duration-150",
            "disabled:cursor-not-allowed disabled:bg-[var(--sb-surface-muted)] disabled:opacity-70",
            variant === "kid"
              ? "rounded-[var(--sb-radius-md)]"
              : "rounded-[var(--sb-radius-sm)]",
            error
              ? "border-[var(--sb-danger)]"
              : "border-[var(--sb-border)] hover:border-[var(--sb-border-strong)]",
            className,
          )}
        >
          <span className="truncate">
            <SelectPrimitive.Value placeholder={placeholder} />
          </span>
          <SelectPrimitive.Icon className="shrink-0 text-[var(--sb-text-subtle)]">
            <ChevronDownIcon width={16} height={16} />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            data-variant={variant}
            position="popper"
            sideOffset={6}
            className={clsx(
              "z-[var(--sb-z-popover)] max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden",
              "border-[length:var(--sb-border-w)] border-[var(--sb-border)] bg-[var(--sb-surface)]",
              "text-[var(--sb-text)] shadow-[var(--sb-shadow-lg)]",
              variant === "kid"
                ? "rounded-[var(--sb-radius-md)]"
                : "rounded-[var(--sb-radius-sm)]",
            )}
          >
            <SelectPrimitive.ScrollUpButton className="flex h-7 items-center justify-center bg-[var(--sb-surface)] text-[var(--sb-text-muted)]">
              <ChevronUpIcon width={16} height={16} />
            </SelectPrimitive.ScrollUpButton>
            <SelectPrimitive.Viewport className="p-[var(--sb-space-1)]">
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={clsx(
                    "relative flex cursor-pointer select-none items-center justify-between gap-[var(--sb-space-2)]",
                    "px-[var(--sb-space-3)] py-[var(--sb-space-2)] pr-9",
                    "text-[length:var(--sb-font-size-sm)] text-[var(--sb-text)] outline-none",
                    "data-[highlighted]:bg-[var(--sb-primary-soft)] data-[highlighted]:text-[var(--sb-primary-soft-fg)]",
                    "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
                    variant === "kid"
                      ? "rounded-[var(--sb-radius-sm)]"
                      : "rounded-[var(--sb-radius-xs)]",
                  )}
                >
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="absolute right-[var(--sb-space-2)] inline-flex items-center text-[var(--sb-primary)]">
                    <CheckIcon width={16} height={16} />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
            <SelectPrimitive.ScrollDownButton className="flex h-7 items-center justify-center bg-[var(--sb-surface)] text-[var(--sb-text-muted)]">
              <ChevronDownIcon width={16} height={16} />
            </SelectPrimitive.ScrollDownButton>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>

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
}
