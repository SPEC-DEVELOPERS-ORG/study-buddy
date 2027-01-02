"use client";

import { createContext, useContext, type ComponentPropsWithoutRef } from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import clsx from "clsx";
import type { UiVariant, VariantProp } from "./types";

const TabsVariantContext = createContext<UiVariant>("default");

export interface TabsProps
  extends ComponentPropsWithoutRef<typeof TabsPrimitive.Root>,
    VariantProp {}

export function Tabs({ variant = "default", className, children, ...props }: TabsProps) {
  return (
    <TabsVariantContext.Provider value={variant}>
      <TabsPrimitive.Root
        data-variant={variant}
        className={clsx("w-full", className)}
        {...props}
      >
        {children}
      </TabsPrimitive.Root>
    </TabsVariantContext.Provider>
  );
}

export function TabsList({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.List>) {
  const variant = useContext(TabsVariantContext);
  return (
    <TabsPrimitive.List
      className={clsx(
        "inline-flex max-w-full items-center gap-[var(--sb-space-1)] overflow-x-auto",
        "border-[length:var(--sb-border-w)] border-[var(--sb-border-subtle)] bg-[var(--sb-surface-muted)] p-[var(--sb-space-1)]",
        variant === "kid"
          ? "rounded-[var(--sb-radius-lg)]"
          : "rounded-[var(--sb-radius-md)]",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>) {
  const variant = useContext(TabsVariantContext);
  return (
    <TabsPrimitive.Trigger
      className={clsx(
        "sb-focus-ring inline-flex shrink-0 items-center justify-center whitespace-nowrap",
        "px-[var(--sb-space-3)] py-[var(--sb-space-2)]",
        "text-[length:var(--sb-font-size-sm)] font-semibold text-[var(--sb-text-muted)]",
        "transition-colors duration-150",
        "hover:text-[var(--sb-text)]",
        "data-[state=active]:bg-[var(--sb-surface)] data-[state=active]:text-[var(--sb-text)] data-[state=active]:shadow-[var(--sb-shadow-sm)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        variant === "kid"
          ? "rounded-[var(--sb-radius-md)] data-[state=active]:text-[var(--sb-primary)]"
          : "rounded-[var(--sb-radius-sm)]",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={clsx("sb-focus-ring mt-[var(--sb-space-4)] rounded-[var(--sb-radius-sm)]", className)}
      {...props}
    />
  );
}
