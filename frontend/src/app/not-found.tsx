import Link from "next/link";
import { ArrowRightIcon, Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[var(--sb-bg)] px-[var(--sb-space-4)] py-[var(--sb-space-12)] text-[var(--sb-text)]">
      <Card padding="lg" className="w-full max-w-lg text-center">
        <CardHeader className="items-center">
          <Badge tone="warning" size="md">
            404
          </Badge>
          <CardTitle className="mt-[var(--sb-space-2)] text-[length:var(--sb-font-size-2xl)] sm:text-[length:var(--sb-font-size-3xl)]">
            Page not found
          </CardTitle>
          <CardDescription className="max-w-md text-[length:var(--sb-font-size-base)]">
            We couldn&apos;t find the page you were looking for. It may have moved or the address might be mistyped.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col items-center justify-center gap-[var(--sb-space-3)] sm:flex-row">
          <Link
            href="/"
            className="sb-focus-ring inline-flex h-[var(--sb-control-h-md)] w-full items-center justify-center gap-[var(--sb-space-2)] rounded-[var(--sb-radius-md)] bg-[var(--sb-primary)] px-[var(--sb-space-5)] text-[length:var(--sb-font-size-sm)] font-semibold text-[var(--sb-primary-fg)] shadow-[var(--sb-shadow-sm)] transition-colors hover:bg-[var(--sb-primary-hover)] sm:w-auto"
          >
            <span>Back to home</span>
            <ArrowRightIcon width={16} height={16} />
          </Link>
          <Link
            href="/login"
            className="sb-focus-ring inline-flex h-[var(--sb-control-h-md)] w-full items-center justify-center rounded-[var(--sb-radius-md)] border border-[var(--sb-border)] bg-[var(--sb-surface)] px-[var(--sb-space-5)] text-[length:var(--sb-font-size-sm)] font-semibold text-[var(--sb-text)] transition-colors hover:bg-[var(--sb-surface-muted)] sm:w-auto"
          >
            Sign in
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
