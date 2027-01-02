import type { ReactNode } from "react";
import clsx from "clsx";
import type { VariantProp } from "./types";

export interface PageHeaderProps extends VariantProp {
  title: string;
  description?: string;
  eyebrow?: string;
  backLink?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  variant = "default",
  title,
  description,
  eyebrow,
  backLink,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      data-variant={variant}
      className={clsx(
        "flex w-full flex-col gap-[var(--sb-space-3)] border-b border-[var(--sb-border-subtle)] pb-[var(--sb-space-5)]",
        "sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-[var(--sb-space-1)]">
        {backLink && <div className="mb-[var(--sb-space-1)]">{backLink}</div>}
        {eyebrow && (
          <p className="text-[length:var(--sb-font-size-xs)] font-bold tracking-wider text-[var(--sb-primary)] uppercase">
            {eyebrow}
          </p>
        )}
        <h1 className="text-[length:var(--sb-font-size-2xl)] font-bold tracking-tight text-[var(--sb-text)] sm:text-[length:var(--sb-font-size-3xl)]">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-[length:var(--sb-font-size-sm)] text-[var(--sb-text-muted)] sm:text-[length:var(--sb-font-size-base)]">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-[var(--sb-space-2)]">
          {actions}
        </div>
      )}
    </header>
  );
}
