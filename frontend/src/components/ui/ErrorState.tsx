"use client";

import type { ReactNode } from "react";
import clsx from "clsx";
import { AlertCircleIcon, RefreshIcon } from "./icons";
import { Button } from "./Button";
import type { VariantProp } from "./types";

export interface ErrorStateProps extends VariantProp {
  icon?: ReactNode;
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  action?: ReactNode;
  className?: string;
}

export function ErrorState({
  variant = "default",
  icon,
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      data-variant={variant}
      role="alert"
      className={clsx(
        "flex w-full flex-col items-center justify-center px-[var(--sb-space-6)] py-[var(--sb-space-8)] text-center",
        "border-[length:var(--sb-border-w)] border-[var(--sb-danger-border)] bg-[var(--sb-danger-soft)]",
        variant === "kid"
          ? "rounded-[var(--sb-radius-xl)]"
          : "rounded-[var(--sb-radius-lg)]",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="mb-[var(--sb-space-3)] flex h-12 w-12 items-center justify-center rounded-full bg-[var(--sb-surface)] text-[var(--sb-danger)] shadow-[var(--sb-shadow-sm)]"
      >
        {icon ?? <AlertCircleIcon width={24} height={24} />}
      </div>
      <h3 className="text-[length:var(--sb-font-size-lg)] font-bold text-[var(--sb-danger-soft-fg)]">
        {title}
      </h3>
      <p className="mt-[var(--sb-space-2)] max-w-md text-[length:var(--sb-font-size-sm)] text-[var(--sb-danger-soft-fg)] opacity-90">
        {message}
      </p>
      {(onRetry || action) && (
        <div className="mt-[var(--sb-space-5)] flex flex-wrap items-center justify-center gap-[var(--sb-space-2)]">
          {onRetry && (
            <Button
              variant={variant}
              intent="outline"
              onClick={onRetry}
              leftIcon={<RefreshIcon width={16} height={16} />}
            >
              {retryLabel}
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
