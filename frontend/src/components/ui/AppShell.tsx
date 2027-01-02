"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import clsx from "clsx";
import { Badge } from "./Badge";
import { ToastProvider } from "./Toast";
import {
  BookOpenIcon,
  ChevronDownIcon,
  CloseIcon,
  LogOutIcon,
  MenuIcon,
  UserIcon,
} from "./icons";
import { sbFastTransition, sbInstantTransition } from "./motion";
import type { VariantProp } from "./types";

export interface AppShellNavItem {
  label: string;
  href: string;
  icon?: ReactNode;
  badge?: string | number;
  exact?: boolean;
}

export interface AppShellUser {
  name: string;
  email?: string | null;
  username?: string | null;
  roleLabel?: string;
}

export interface AppShellProps extends VariantProp {
  brand?: ReactNode;
  brandHref?: string;
  navItems?: AppShellNavItem[];
  showSidebar?: boolean;
  sidebarFooter?: ReactNode;
  headerActions?: ReactNode;
  user?: AppShellUser | null;
  onLogout?: () => void | Promise<void>;
  isLoggingOut?: boolean;
  children: ReactNode;
}

function isLinkActive(pathname: string, item: AppShellNavItem): boolean {
  if (item.exact) {
    return pathname === item.href;
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppShell({
  variant = "default",
  brand,
  brandHref = "/",
  navItems = [],
  showSidebar = true,
  sidebarFooter,
  headerActions,
  user,
  onLogout,
  isLoggingOut = false,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const transition = prefersReducedMotion ? sbInstantTransition : sbFastTransition;

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  const hasNav = navItems.length > 0;
  const renderSidebar = showSidebar && hasNav;

  useEffect(() => {
    if (!userMenuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [userMenuOpen]);

  useEffect(() => {
    if (!mobileNavOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileNavOpen]);

  async function handleLogoutClick() {
    setUserMenuOpen(false);
    await onLogout?.();
  }

  return (
    <div
      data-variant={variant}
      className="flex min-h-screen w-full flex-col bg-[var(--sb-bg)] text-[var(--sb-text)]"
    >
      {/* Top Navbar */}
      <header className="sticky top-0 z-[var(--sb-z-navbar)] h-[var(--sb-navbar-h)] w-full border-b border-[var(--sb-border-subtle)] bg-[var(--sb-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full w-full items-center justify-between gap-[var(--sb-space-3)] px-[var(--sb-space-4)] lg:px-[var(--sb-space-6)]">
          <div className="flex min-w-0 items-center gap-[var(--sb-space-2)]">
            {hasNav && (
              <button
                type="button"
                aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={mobileNavOpen}
                onClick={() => setMobileNavOpen((open) => !open)}
                className={clsx(
                  "sb-focus-ring inline-flex h-10 w-10 items-center justify-center rounded-[var(--sb-radius-md)]",
                  "text-[var(--sb-text)] transition-colors hover:bg-[var(--sb-surface-muted)]",
                  renderSidebar ? "lg:hidden" : "md:hidden",
                )}
              >
                {mobileNavOpen ? <CloseIcon width={20} height={20} /> : <MenuIcon width={20} height={20} />}
              </button>
            )}

            <Link
              href={brandHref}
              className="sb-focus-ring inline-flex shrink-0 items-center gap-[var(--sb-space-2)] rounded-[var(--sb-radius-sm)] font-bold text-[var(--sb-text)]"
            >
              {brand ?? (
                <>
                  <span
                    aria-hidden="true"
                    className={clsx(
                      "flex h-9 w-9 items-center justify-center bg-[var(--sb-primary)] text-[var(--sb-primary-fg)]",
                      variant === "kid"
                        ? "rounded-[var(--sb-radius-md)]"
                        : "rounded-[var(--sb-radius-sm)]",
                    )}
                  >
                    <BookOpenIcon width={18} height={18} />
                  </span>
                  <span className="truncate text-[length:var(--sb-font-size-base)]">
                    JU StudyBuddy
                  </span>
                </>
              )}
            </Link>

            {!renderSidebar && hasNav && (
              <nav
                aria-label="Primary navigation"
                className="ml-[var(--sb-space-4)] hidden items-center gap-[var(--sb-space-1)] md:flex"
              >
                {navItems.map((item) => {
                  const active = isLinkActive(pathname, item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={clsx(
                        "sb-focus-ring inline-flex items-center gap-[var(--sb-space-2)] px-[var(--sb-space-3)] py-[var(--sb-space-2)]",
                        "text-[length:var(--sb-font-size-sm)] font-semibold transition-colors",
                        variant === "kid"
                          ? "rounded-[var(--sb-radius-md)]"
                          : "rounded-[var(--sb-radius-sm)]",
                        active
                          ? "bg-[var(--sb-primary-soft)] text-[var(--sb-primary-soft-fg)]"
                          : "text-[var(--sb-text-muted)] hover:bg-[var(--sb-surface-muted)] hover:text-[var(--sb-text)]",
                      )}
                    >
                      {item.icon && <span className="shrink-0">{item.icon}</span>}
                      <span>{item.label}</span>
                      {item.badge !== undefined && (
                        <Badge variant={variant} tone={active ? "primary" : "neutral"} size="sm">
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-[var(--sb-space-2)]">
            {headerActions}

            {user && (
              <div ref={menuContainerRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  onClick={() => setUserMenuOpen((open) => !open)}
                  className={clsx(
                    "sb-focus-ring inline-flex items-center gap-[var(--sb-space-2)] border border-[var(--sb-border-subtle)]",
                    "bg-[var(--sb-surface)] px-[var(--sb-space-2)] py-1.5 text-[var(--sb-text)]",
                    "transition-colors hover:bg-[var(--sb-surface-muted)]",
                    variant === "kid"
                      ? "rounded-[var(--sb-radius-lg)]"
                      : "rounded-[var(--sb-radius-full)]",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--sb-primary-soft)] text-[length:var(--sb-font-size-xs)] font-bold text-[var(--sb-primary-soft-fg)]"
                  >
                    {getInitials(user.name)}
                  </span>
                  <span className="hidden max-w-32 truncate text-[length:var(--sb-font-size-sm)] font-semibold sm:inline">
                    {user.name}
                  </span>
                  <ChevronDownIcon width={15} height={15} className="text-[var(--sb-text-subtle)]" />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      role="menu"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                      transition={transition}
                      className={clsx(
                        "absolute right-0 mt-[var(--sb-space-2)] w-64 overflow-hidden",
                        "border-[length:var(--sb-border-w)] border-[var(--sb-border)] bg-[var(--sb-surface)]",
                        "p-[var(--sb-space-2)] shadow-[var(--sb-shadow-lg)]",
                        variant === "kid"
                          ? "rounded-[var(--sb-radius-lg)]"
                          : "rounded-[var(--sb-radius-md)]",
                      )}
                    >
                      <div className="flex flex-col gap-1 border-b border-[var(--sb-border-subtle)] px-[var(--sb-space-2)] pb-[var(--sb-space-3)] pt-[var(--sb-space-1)]">
                        <div className="flex items-center gap-2">
                          <UserIcon width={15} height={15} className="shrink-0 text-[var(--sb-text-subtle)]" />
                          <span className="truncate text-[length:var(--sb-font-size-sm)] font-bold text-[var(--sb-text)]">
                            {user.name}
                          </span>
                        </div>
                        {(user.email || user.username) && (
                          <p className="truncate pl-6 text-[length:var(--sb-font-size-xs)] text-[var(--sb-text-muted)]">
                            {user.email ?? `@${user.username}`}
                          </p>
                        )}
                        {user.roleLabel && (
                          <div className="pl-6 pt-1">
                            <Badge variant={variant} tone="primary" size="sm">
                              {user.roleLabel}
                            </Badge>
                          </div>
                        )}
                      </div>

                      {onLogout && (
                        <button
                          type="button"
                          role="menuitem"
                          disabled={isLoggingOut}
                          onClick={() => void handleLogoutClick()}
                          className={clsx(
                            "sb-focus-ring mt-[var(--sb-space-2)] flex w-full items-center gap-[var(--sb-space-2)]",
                            "px-[var(--sb-space-2)] py-[var(--sb-space-2)] text-left",
                            "text-[length:var(--sb-font-size-sm)] font-semibold text-[var(--sb-danger)]",
                            "transition-colors hover:bg-[var(--sb-danger-soft)]",
                            "disabled:cursor-not-allowed disabled:opacity-60",
                            variant === "kid"
                              ? "rounded-[var(--sb-radius-md)]"
                              : "rounded-[var(--sb-radius-sm)]",
                          )}
                        >
                          <LogOutIcon width={16} height={16} />
                          <span>{isLoggingOut ? "Signing out..." : "Sign out"}</span>
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex w-full flex-1">
        {/* Desktop Sidebar */}
        {renderSidebar && (
          <aside className="hidden w-[var(--sb-sidebar-w)] shrink-0 flex-col border-r border-[var(--sb-border-subtle)] bg-[var(--sb-surface)] lg:flex">
            <nav
              aria-label="Sidebar navigation"
              className="flex flex-1 flex-col gap-[var(--sb-space-1)] p-[var(--sb-space-3)]"
            >
              {navItems.map((item) => {
                const active = isLinkActive(pathname, item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      "sb-focus-ring flex items-center justify-between gap-[var(--sb-space-2)]",
                      "px-[var(--sb-space-3)] py-[var(--sb-space-2)]",
                      "text-[length:var(--sb-font-size-sm)] font-semibold transition-colors",
                      variant === "kid"
                        ? "rounded-[var(--sb-radius-md)]"
                        : "rounded-[var(--sb-radius-sm)]",
                      active
                        ? "bg-[var(--sb-primary-soft)] text-[var(--sb-primary-soft-fg)]"
                        : "text-[var(--sb-text-muted)] hover:bg-[var(--sb-surface-muted)] hover:text-[var(--sb-text)]",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-[var(--sb-space-2)]">
                      {item.icon && <span className="shrink-0">{item.icon}</span>}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <Badge variant={variant} tone={active ? "primary" : "neutral"} size="sm">
                        {item.badge}
                      </Badge>
                    )}
                  </Link>
                );
              })}
            </nav>
            {sidebarFooter && (
              <div className="border-t border-[var(--sb-border-subtle)] p-[var(--sb-space-3)]">
                {sidebarFooter}
              </div>
            )}
          </aside>
        )}

        {/* Mobile Drawer */}
        <AnimatePresence>
          {hasNav && mobileNavOpen && (
            <div className={clsx("fixed inset-0 z-[var(--sb-z-sidebar)] flex", renderSidebar ? "lg:hidden" : "md:hidden")}>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={transition}
                aria-hidden="true"
                onClick={() => setMobileNavOpen(false)}
                className="fixed inset-0 bg-[var(--sb-surface-overlay)] backdrop-blur-[2px]"
              />
              <motion.aside
                aria-label="Mobile navigation"
                initial={prefersReducedMotion ? { x: 0 } : { x: "-100%" }}
                animate={{ x: 0 }}
                exit={prefersReducedMotion ? { x: 0 } : { x: "-100%" }}
                transition={transition}
                className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-[var(--sb-border)] bg-[var(--sb-surface)] shadow-[var(--sb-shadow-lg)]"
              >
                <div className="flex h-[var(--sb-navbar-h)] items-center justify-between border-b border-[var(--sb-border-subtle)] px-[var(--sb-space-4)]">
                  <span className="font-bold text-[var(--sb-text)]">Menu</span>
                  <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setMobileNavOpen(false)}
                    className="sb-focus-ring inline-flex h-9 w-9 items-center justify-center rounded-[var(--sb-radius-sm)] text-[var(--sb-text-muted)] hover:bg-[var(--sb-surface-muted)] hover:text-[var(--sb-text)]"
                  >
                    <CloseIcon width={18} height={18} />
                  </button>
                </div>
                <nav className="flex flex-1 flex-col gap-[var(--sb-space-1)] overflow-y-auto p-[var(--sb-space-3)]">
                  {navItems.map((item) => {
                    const active = isLinkActive(pathname, item);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setMobileNavOpen(false)}
                        className={clsx(
                          "sb-focus-ring flex items-center justify-between gap-[var(--sb-space-2)]",
                          "px-[var(--sb-space-3)] py-[var(--sb-space-3)]",
                          "text-[length:var(--sb-font-size-sm)] font-semibold transition-colors",
                          variant === "kid"
                            ? "rounded-[var(--sb-radius-md)]"
                            : "rounded-[var(--sb-radius-sm)]",
                          active
                            ? "bg-[var(--sb-primary-soft)] text-[var(--sb-primary-soft-fg)]"
                            : "text-[var(--sb-text-muted)] hover:bg-[var(--sb-surface-muted)] hover:text-[var(--sb-text)]",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-[var(--sb-space-2)]">
                          {item.icon && <span className="shrink-0">{item.icon}</span>}
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge !== undefined && (
                          <Badge variant={variant} tone={active ? "primary" : "neutral"} size="sm">
                            {item.badge}
                          </Badge>
                        )}
                      </Link>
                    );
                  })}
                </nav>
                {sidebarFooter && (
                  <div className="border-t border-[var(--sb-border-subtle)] p-[var(--sb-space-3)]">
                    {sidebarFooter}
                  </div>
                )}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="min-w-0 flex-1 px-[var(--sb-space-4)] py-[var(--sb-space-5)] sm:px-[var(--sb-space-6)] lg:px-[var(--sb-space-8)] lg:py-[var(--sb-space-6)]">
          <ToastProvider variant={variant}>{children}</ToastProvider>
        </main>
      </div>
    </div>
  );
}
