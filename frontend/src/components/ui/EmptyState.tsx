import type { ReactNode } from "react";
import clsx from "clsx";
import { InboxIcon } from "./icons";
import type { VariantProp } from "./types";

export interface EmptyStateProps extends VariantProp {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  variant = "default",
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      data-variant={variant}
      className={clsx(
        "flex w-full flex-col items-center justify-center px-[var(--sb-space-6)] py-[var(--sb-space-10)] text-center",
        "border-[length:var(--sb-border-w)] border-dashed border-[var(--sb-border)] bg-[var(--sb-surface)]",
        variant === "kid"
          ? "rounded-[var(--sb-radius-xl)]"
          : "rounded-[var(--sb-radius-lg)]",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className={clsx(
          "mb-[var(--sb-space-4)] flex h-12 w-12 items-center justify-center",
          "bg-[var(--sb-primary-soft)] text-[var(--sb-primary-soft-fg)]",
          variant === "kid" ? "rounded-[var(--sb-radius-lg)]" : "rounded-full",
        )}
      >
        {icon ?? <InboxIcon width={24} height={24} />}
      </div>
      <h3 className="text-[length:var(--sb-font-size-lg)] font-bold text-[var(--sb-text)]">
        {title}
      </h3>
      {description && (
        <p className="mt-[var(--sb-space-2)] max-w-md text-[length:var(--sb-font-size-sm)] text-[var(--sb-text-muted)]">
          {description}
        </p>
      )}
      {action && <div className="mt-[var(--sb-space-5)]">{action}</div>}
    </div>
  );
}
