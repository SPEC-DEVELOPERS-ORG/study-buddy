"use client";

import type { ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "framer-motion";
import clsx from "clsx";
import { CloseIcon } from "./icons";
import { sbFastTransition, sbInstantTransition } from "./motion";
import type { VariantProp } from "./types";

export type ModalSize = "sm" | "md" | "lg";

export interface ModalProps extends VariantProp {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
  closeLabel?: string;
  showCloseButton?: boolean;
  className?: string;
}

const sizeClasses: Record<ModalSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
};

export function Modal({
  variant = "default",
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  size = "md",
  closeLabel = "Close dialog",
  showCloseButton = true,
  className,
}: ModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const transition = prefersReducedMotion ? sbInstantTransition : sbFastTransition;

  return (
    <DialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay asChild>
          <motion.div
            data-variant={variant}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={transition}
            className="fixed inset-0 z-[var(--sb-z-modal)] bg-[var(--sb-surface-overlay)] backdrop-blur-[2px]"
          />
        </DialogPrimitive.Overlay>

        <div
          data-variant={variant}
          className="fixed inset-0 z-[var(--sb-z-modal)] flex items-center justify-center overflow-y-auto p-[var(--sb-space-4)]"
        >
          <DialogPrimitive.Content asChild>
            <motion.div
              data-variant={variant}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={transition}
              className={clsx(
                "relative w-full border-[length:var(--sb-border-w)] border-[var(--sb-border)]",
                "bg-[var(--sb-surface)] p-[var(--sb-space-5)] text-[var(--sb-text)]",
                "shadow-[var(--sb-shadow-lg)] outline-none sm:p-[var(--sb-space-6)]",
                variant === "kid"
                  ? "rounded-[var(--sb-radius-xl)]"
                  : "rounded-[var(--sb-radius-lg)]",
                sizeClasses[size],
                className,
              )}
            >
              <div className="flex items-start justify-between gap-[var(--sb-space-4)]">
                <div className="flex flex-col gap-[var(--sb-space-1)]">
                  <DialogPrimitive.Title className="text-[length:var(--sb-font-size-lg)] font-bold leading-[var(--sb-leading-tight)] text-[var(--sb-text)]">
                    {title}
                  </DialogPrimitive.Title>
                  {description && (
                    <DialogPrimitive.Description className="text-[length:var(--sb-font-size-sm)] text-[var(--sb-text-muted)]">
                      {description}
                    </DialogPrimitive.Description>
                  )}
                </div>
                {showCloseButton && (
                  <DialogPrimitive.Close
                    aria-label={closeLabel}
                    className={clsx(
                      "sb-focus-ring inline-flex h-8 w-8 shrink-0 items-center justify-center",
                      "rounded-[var(--sb-radius-sm)] text-[var(--sb-text-muted)]",
                      "transition-colors hover:bg-[var(--sb-surface-muted)] hover:text-[var(--sb-text)]",
                    )}
                  >
                    <CloseIcon width={18} height={18} />
                  </DialogPrimitive.Close>
                )}
              </div>

              {children && (
                <div className="mt-[var(--sb-space-4)] text-[length:var(--sb-font-size-sm)] text-[var(--sb-text)]">
                  {children}
                </div>
              )}

              {footer && (
                <div className="mt-[var(--sb-space-6)] flex flex-wrap items-center justify-end gap-[var(--sb-space-2)]">
                  {footer}
                </div>
              )}
            </motion.div>
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
