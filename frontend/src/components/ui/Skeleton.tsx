import clsx from "clsx";
import type { VariantProp } from "./types";

export type SkeletonShape = "text" | "rect" | "circle";

export interface SkeletonProps extends VariantProp {
  shape?: SkeletonShape;
  lines?: number;
  width?: string;
  height?: string;
  className?: string;
}

export function Skeleton({
  variant = "default",
  shape = "rect",
  lines = 1,
  width,
  height,
  className,
}: SkeletonProps) {
  if (shape === "text" && lines > 1) {
    return (
      <div
        data-variant={variant}
        aria-hidden="true"
        className={clsx("flex w-full flex-col gap-[var(--sb-space-2)]", className)}
      >
        {Array.from({ length: lines }).map((_, idx) => (
          <div
            key={idx}
            className={clsx(
              "sb-skeleton h-4",
              variant === "kid"
                ? "rounded-[var(--sb-radius-sm)]"
                : "rounded-[var(--sb-radius-xs)]",
              idx === lines - 1 ? "w-3/4" : "w-full",
            )}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      data-variant={variant}
      aria-hidden="true"
      style={{ width, height }}
      className={clsx(
        "sb-skeleton",
        shape === "circle" && "h-10 w-10 rounded-full",
        shape === "text" &&
          clsx(
            "h-4 w-full",
            variant === "kid"
              ? "rounded-[var(--sb-radius-sm)]"
              : "rounded-[var(--sb-radius-xs)]",
          ),
        shape === "rect" &&
          clsx(
            "h-24 w-full",
            variant === "kid"
              ? "rounded-[var(--sb-radius-lg)]"
              : "rounded-[var(--sb-radius-md)]",
          ),
        className,
      )}
    />
  );
}
