"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";
import clsx from "clsx";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoIcon,
  WarningIcon,
} from "./icons";
import type { UiVariant, VariantProp } from "./types";

export type ToastTone = "info" | "success" | "warning" | "danger";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  duration?: number;
  variant?: UiVariant;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface ToastProps extends VariantProp {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  tone?: ToastTone;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

const toneClasses: Record<ToastTone, string> = {
  info: "border-[var(--sb-primary-soft-border)] bg-[var(--sb-surface)] text-[var(--sb-text)]",
  success: "border-[var(--sb-success-border)] bg-[var(--sb-success-soft)] text-[var(--sb-success-soft-fg)]",
  warning: "border-[var(--sb-warning-border)] bg-[var(--sb-warning-soft)] text-[var(--sb-warning-soft-fg)]",
  danger: "border-[var(--sb-danger-border)] bg-[var(--sb-danger-soft)] text-[var(--sb-danger-soft-fg)]",
};

const toneIconColor: Record<ToastTone, string> = {
  info: "text-[var(--sb-primary)]",
  success: "text-[var(--sb-success)]",
  warning: "text-[var(--sb-warning)]",
  danger: "text-[var(--sb-danger)]",
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  switch (tone) {
    case "success":
      return <CheckCircleIcon width={18} height={18} />;
    case "warning":
      return <WarningIcon width={18} height={18} />;
    case "danger":
      return <AlertCircleIcon width={18} height={18} />;
    default:
      return <InfoIcon width={18} height={18} />;
  }
}

export function Toast({
  variant = "default",
  open,
  onOpenChange,
  title,
  description,
  tone = "info",
  duration = 4500,
  action,
  className,
}: ToastProps) {
  return (
    <ToastPrimitive.Root
      data-variant={variant}
      open={open}
      onOpenChange={onOpenChange}
      duration={duration}
      className={clsx(
        "pointer-events-auto flex w-full items-start gap-[var(--sb-space-3)]",
        "border-[length:var(--sb-border-w)] p-[var(--sb-space-4)] shadow-[var(--sb-shadow-lg)]",
        variant === "kid"
          ? "rounded-[var(--sb-radius-lg)]"
          : "rounded-[var(--sb-radius-md)]",
        toneClasses[tone],
        className,
      )}
    >
      <span className={clsx("mt-0.5 shrink-0", toneIconColor[tone])}>
        <ToastIcon tone={tone} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <ToastPrimitive.Title className="text-[length:var(--sb-font-size-sm)] font-semibold">
          {title}
        </ToastPrimitive.Title>
        {description && (
          <ToastPrimitive.Description className="text-[length:var(--sb-font-size-xs)] opacity-90">
            {description}
          </ToastPrimitive.Description>
        )}
        {action && (
          <ToastPrimitive.Action
            altText={action.label}
            onClick={action.onClick}
            className="sb-focus-ring mt-[var(--sb-space-2)] w-fit rounded-[var(--sb-radius-xs)] text-[length:var(--sb-font-size-xs)] font-semibold underline underline-offset-2"
          >
            {action.label}
          </ToastPrimitive.Action>
        )}
      </div>
      <ToastPrimitive.Close
        aria-label="Dismiss notification"
        className="sb-focus-ring inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--sb-radius-xs)] opacity-75 transition-opacity hover:opacity-100"
      >
        <CloseIcon width={15} height={15} />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}

interface ToastContextValue {
  toast: (options: Omit<ToastItem, "id">) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export interface ToastProviderProps extends VariantProp {
  children: ReactNode;
}

export function ToastProvider({ variant = "default", children }: ToastProviderProps) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const counterRef = useRef(0);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback((options: Omit<ToastItem, "id">) => {
    counterRef.current += 1;
    const id = `sb-toast-${counterRef.current}`;
    setItems((prev) => [...prev, { ...options, id, variant: options.variant ?? variant }]);
    return id;
  }, [variant]);

  const contextValue = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={contextValue}>
      <ToastPrimitive.Provider swipeDirection="right">
        {children}
        {items.map((item) => (
          <Toast
            key={item.id}
            variant={item.variant ?? variant}
            open
            onOpenChange={(open) => {
              if (!open) dismiss(item.id);
            }}
            title={item.title}
            description={item.description}
            tone={item.tone}
            duration={item.duration}
            action={item.action}
          />
        ))}
        <ToastPrimitive.Viewport
          data-variant={variant}
          className="pointer-events-none fixed right-0 bottom-0 z-[var(--sb-z-toast)] flex max-h-screen w-full max-w-sm flex-col gap-[var(--sb-space-2)] p-[var(--sb-space-4)] outline-none"
        />
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
}

export function ToastStandaloneViewport({
  variant = "default",
  children,
}: {
  variant?: UiVariant;
  children: ReactNode;
}) {
  return (
    <ToastPrimitive.Provider swipeDirection="right">
      {children}
      <ToastPrimitive.Viewport
        data-variant={variant}
        className="pointer-events-none fixed right-0 bottom-0 z-[var(--sb-z-toast)] flex max-h-screen w-full max-w-sm flex-col gap-[var(--sb-space-2)] p-[var(--sb-space-4)] outline-none"
      />
    </ToastPrimitive.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
