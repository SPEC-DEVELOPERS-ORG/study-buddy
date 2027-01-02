import type { HTMLAttributes } from "react";
import clsx from "clsx";
import type { VariantProp } from "./types";

export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends HTMLAttributes<HTMLDivElement>, VariantProp {
  padding?: CardPadding;
  interactive?: boolean;
}

const paddingClasses: Record<CardPadding, string> = {
  none: "",
  sm: "p-[var(--sb-space-4)]",
  md: "p-[var(--sb-space-5)] sm:p-[var(--sb-space-6)]",
  lg: "p-[var(--sb-space-6)] sm:p-[var(--sb-space-8)]",
};

export function Card({
  variant = "default",
  padding = "md",
  interactive = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      data-variant={variant}
      className={clsx(
        "border-[length:var(--sb-border-w)] border-[var(--sb-border-subtle)] bg-[var(--sb-surface)] text-[var(--sb-text)] shadow-[var(--sb-shadow-sm)]",
        variant === "kid"
          ? "rounded-[var(--sb-radius-xl)] border-[var(--sb-border)] shadow-[var(--sb-shadow-md)]"
          : "rounded-[var(--sb-radius-lg)]",
        interactive &&
          "transition-all duration-150 hover:border-[var(--sb-border-strong)] hover:shadow-[var(--sb-shadow-md)]",
        paddingClasses[padding],
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx("flex flex-col gap-[var(--sb-space-1)]", className)}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={clsx(
        "text-[length:var(--sb-font-size-lg)] font-bold leading-[var(--sb-leading-tight)] text-[var(--sb-text)]",
        className,
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={clsx(
        "text-[length:var(--sb-font-size-sm)] text-[var(--sb-text-muted)]",
        className,
      )}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx("mt-[var(--sb-space-4)]", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(
        "mt-[var(--sb-space-5)] flex flex-wrap items-center gap-[var(--sb-space-2)]",
        className,
      )}
      {...props}
    />
  );
}
