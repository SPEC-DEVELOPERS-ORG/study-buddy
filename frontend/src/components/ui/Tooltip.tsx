"use client";

import type { ReactNode } from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import clsx from "clsx";
import type { VariantProp } from "./types";

export const TooltipProvider = TooltipPrimitive.Provider;

export interface TooltipProps extends VariantProp {
  content: ReactNode;
  children: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  delayDuration?: number;
  sideOffset?: number;
  className?: string;
}

export function Tooltip({
  variant = "default",
  content,
  children,
  side = "top",
  align = "center",
  delayDuration = 200,
  sideOffset = 6,
  className,
}: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            data-variant={variant}
            side={side}
            align={align}
            sideOffset={sideOffset}
            className={clsx(
              "z-[var(--sb-z-tooltip)] max-w-xs border-[length:var(--sb-border-w)]",
              "border-[var(--sb-border-strong)] bg-[var(--sb-text)] px-[var(--sb-space-3)] py-[var(--sb-space-1)]",
              "text-[length:var(--sb-font-size-xs)] font-medium text-[var(--sb-text-inverse)]",
              "shadow-[var(--sb-shadow-md)]",
              variant === "kid"
                ? "rounded-[var(--sb-radius-md)]"
                : "rounded-[var(--sb-radius-xs)]",
              className,
            )}
          >
            {content}
            <TooltipPrimitive.Arrow className="fill-[var(--sb-text)]" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
