import type { ReactNode } from "react";
import Link from "next/link";
import { BookOpenIcon } from "@/components/ui";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--sb-bg)] text-[var(--sb-text)]">
      <header className="w-full border-b border-[var(--sb-border-subtle)] bg-[var(--sb-surface)]">
        <div className="mx-auto flex h-[var(--sb-navbar-h)] w-full max-w-6xl items-center justify-between px-[var(--sb-space-4)] sm:px-[var(--sb-space-6)]">
          <Link
            href="/"
            className="sb-focus-ring inline-flex items-center gap-[var(--sb-space-2)] rounded-[var(--sb-radius-sm)] font-bold text-[var(--sb-text)]"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-[var(--sb-radius-sm)] bg-[var(--sb-primary)] text-[var(--sb-primary-fg)]"
            >
              <BookOpenIcon width={18} height={18} />
            </span>
            <span className="text-[length:var(--sb-font-size-base)]">JU StudyBuddy</span>
          </Link>

          <Link
            href="/"
            className="sb-focus-ring rounded-[var(--sb-radius-sm)] px-[var(--sb-space-3)] py-[var(--sb-space-1)] text-[length:var(--sb-font-size-sm)] font-semibold text-[var(--sb-text-muted)] transition-colors hover:bg-[var(--sb-surface-muted)] hover:text-[var(--sb-text)]"
          >
            Back home
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-[var(--sb-space-4)] py-[var(--sb-space-8)] sm:px-[var(--sb-space-6)]">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="py-[var(--sb-space-4)] text-center text-[length:var(--sb-font-size-xs)] text-[var(--sb-text-subtle)]">
        JU StudyBuddy — AI-assisted learning for students and young learners.
      </footer>
    </div>
  );
}
