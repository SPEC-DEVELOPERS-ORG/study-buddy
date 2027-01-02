import Link from "next/link";
import {
  ArrowRightIcon,
  Badge,
  BookOpenIcon,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CheckCircleIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
} from "@/components/ui";

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--sb-bg)] text-[var(--sb-text)]">
      {/* Header */}
      <header className="sticky top-0 z-[var(--sb-z-navbar)] w-full border-b border-[var(--sb-border-subtle)] bg-[var(--sb-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[var(--sb-navbar-h)] w-full max-w-6xl items-center justify-between gap-[var(--sb-space-3)] px-[var(--sb-space-4)] sm:px-[var(--sb-space-6)]">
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

          <nav aria-label="Account navigation" className="flex items-center gap-[var(--sb-space-2)]">
            <Link
              href="/login"
              className="sb-focus-ring inline-flex h-[var(--sb-control-h-sm)] items-center justify-center rounded-[var(--sb-radius-md)] px-[var(--sb-space-3)] text-[length:var(--sb-font-size-sm)] font-semibold text-[var(--sb-text)] transition-colors hover:bg-[var(--sb-surface-muted)]"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="sb-focus-ring inline-flex h-[var(--sb-control-h-sm)] items-center justify-center rounded-[var(--sb-radius-md)] bg-[var(--sb-primary)] px-[var(--sb-space-3)] text-[length:var(--sb-font-size-sm)] font-semibold text-[var(--sb-primary-fg)] shadow-[var(--sb-shadow-sm)] transition-colors hover:bg-[var(--sb-primary-hover)]"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-[var(--sb-space-10)] px-[var(--sb-space-4)] py-[var(--sb-space-10)] sm:px-[var(--sb-space-6)] sm:py-[var(--sb-space-12)]">
        {/* Hero */}
        <section className="mx-auto flex max-w-3xl flex-col items-center gap-[var(--sb-space-4)] text-center">
          <Badge tone="primary" size="md" icon={<SparklesIcon width={14} height={14} />}>
            AI-assisted learning platform
          </Badge>
          <h1 className="text-[length:var(--sb-font-size-3xl)] font-bold tracking-tight text-[var(--sb-text)] sm:text-[length:var(--sb-font-size-4xl)]">
            Choose your learning pathway
          </h1>
          <p className="max-w-2xl text-[length:var(--sb-font-size-base)] text-[var(--sb-text-muted)] sm:text-[length:var(--sb-font-size-lg)]">
            JU StudyBuddy adapts to how you learn — playful guided lessons for young learners, and focused AI study tools for teens and university students.
          </p>
        </section>

        {/* Two Pathway Entry Points */}
        <section
          aria-label="Learning pathways"
          className="grid grid-cols-1 gap-[var(--sb-space-6)] md:grid-cols-2"
        >
          {/* Pathway 1: Teens & University Students */}
          <Card variant="default" padding="lg" interactive className="flex flex-col justify-between">
            <div>
              <CardHeader>
                <div className="mb-[var(--sb-space-3)] flex items-center justify-between gap-[var(--sb-space-2)]">
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 items-center justify-center rounded-[var(--sb-radius-lg)] bg-[var(--sb-primary-soft)] text-[var(--sb-primary-soft-fg)]"
                  >
                    <BookOpenIcon width={24} height={24} />
                  </span>
                  <Badge tone="primary">High School &amp; University</Badge>
                </div>
                <CardTitle className="text-[length:var(--sb-font-size-2xl)]">
                  Teens &amp; University Students
                </CardTitle>
                <CardDescription className="text-[length:var(--sb-font-size-base)]">
                  Turn lecture notes, code snippets, and PDFs into study materials in seconds.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <ul className="flex flex-col gap-[var(--sb-space-2)] text-[length:var(--sb-font-size-sm)] text-[var(--sb-text-muted)]">
                  <li className="flex items-start gap-[var(--sb-space-2)]">
                    <CheckCircleIcon width={18} height={18} className="mt-0.5 shrink-0 text-[var(--sb-accent)]" />
                    <span>Upload PDFs or paste notes and code by subject</span>
                  </li>
                  <li className="flex items-start gap-[var(--sb-space-2)]">
                    <CheckCircleIcon width={18} height={18} className="mt-0.5 shrink-0 text-[var(--sb-accent)]" />
                    <span>Generate summaries, quizzes, flashcards, slides &amp; concept maps</span>
                  </li>
                  <li className="flex items-start gap-[var(--sb-space-2)]">
                    <CheckCircleIcon width={18} height={18} className="mt-0.5 shrink-0 text-[var(--sb-accent)]" />
                    <span>Save your generation history and export to Markdown or text</span>
                  </li>
                </ul>
              </CardContent>
            </div>

            <CardFooter className="mt-[var(--sb-space-8)] flex-col items-stretch sm:flex-row sm:items-center">
              <Link
                href="/register"
                className="sb-focus-ring inline-flex h-[var(--sb-control-h-lg)] flex-1 items-center justify-center gap-[var(--sb-space-2)] rounded-[var(--sb-radius-md)] bg-[var(--sb-primary)] px-[var(--sb-space-5)] text-[length:var(--sb-font-size-base)] font-semibold text-[var(--sb-primary-fg)] shadow-[var(--sb-shadow-sm)] transition-colors hover:bg-[var(--sb-primary-hover)]"
              >
                <span>Start studying</span>
                <ArrowRightIcon width={18} height={18} />
              </Link>
              <Link
                href="/login"
                className="sb-focus-ring inline-flex h-[var(--sb-control-h-lg)] items-center justify-center rounded-[var(--sb-radius-md)] border border-[var(--sb-border)] bg-[var(--sb-surface)] px-[var(--sb-space-5)] text-[length:var(--sb-font-size-base)] font-semibold text-[var(--sb-text)] transition-colors hover:bg-[var(--sb-surface-muted)]"
              >
                Sign in
              </Link>
            </CardFooter>
          </Card>

          {/* Pathway 2: Young Learners */}
          <Card variant="kid" padding="lg" interactive className="flex flex-col justify-between bg-[var(--sb-bg)]">
            <div>
              <CardHeader>
                <div className="mb-[var(--sb-space-3)] flex items-center justify-between gap-[var(--sb-space-2)]">
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 items-center justify-center rounded-[var(--sb-radius-lg)] bg-[var(--sb-accent-soft)] text-[var(--sb-accent-soft-fg)]"
                  >
                    <StarIcon width={24} height={24} />
                  </span>
                  <Badge variant="kid" tone="accent">Ages 5–12</Badge>
                </div>
                <CardTitle className="text-[length:var(--sb-font-size-2xl)]">
                  Young Learners
                </CardTitle>
                <CardDescription className="text-[length:var(--sb-font-size-base)]">
                  Fun, safe, bite-sized lessons with interactive quizzes, points, and badges.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <ul className="flex flex-col gap-[var(--sb-space-2)] text-[length:var(--sb-font-size-sm)] text-[var(--sb-text-muted)]">
                  <li className="flex items-start gap-[var(--sb-space-2)]">
                    <CheckCircleIcon width={18} height={18} className="mt-0.5 shrink-0 text-[var(--sb-success)]" />
                    <span>Colorful lessons matched to your child&apos;s age band</span>
                  </li>
                  <li className="flex items-start gap-[var(--sb-space-2)]">
                    <CheckCircleIcon width={18} height={18} className="mt-0.5 shrink-0 text-[var(--sb-success)]" />
                    <span>Earn stars, streaks, levels, and collectible badges</span>
                  </li>
                  <li className="flex items-start gap-[var(--sb-space-2)]">
                    <ShieldCheckIcon width={18} height={18} className="mt-0.5 shrink-0 text-[var(--sb-accent)]" />
                    <span>Parent and teacher managed accounts with progress tracking</span>
                  </li>
                </ul>
              </CardContent>
            </div>

            <CardFooter className="mt-[var(--sb-space-8)] flex-col items-stretch sm:flex-row sm:items-center">
              <Link
                href="/login?pathway=young"
                className="sb-focus-ring inline-flex h-[var(--sb-control-h-lg)] flex-1 items-center justify-center gap-[var(--sb-space-2)] rounded-[var(--sb-radius-lg)] bg-[var(--sb-primary)] px-[var(--sb-space-5)] text-[length:var(--sb-font-size-base)] font-semibold text-[var(--sb-primary-fg)] shadow-[var(--sb-shadow-sm)] transition-colors hover:bg-[var(--sb-primary-hover)]"
              >
                <span>Young Learner sign in</span>
                <ArrowRightIcon width={18} height={18} />
              </Link>
              <Link
                href="/register"
                className="sb-focus-ring inline-flex h-[var(--sb-control-h-lg)] items-center justify-center rounded-[var(--sb-radius-lg)] border-[length:var(--sb-border-w)] border-[var(--sb-border)] bg-[var(--sb-surface)] px-[var(--sb-space-5)] text-[length:var(--sb-font-size-base)] font-semibold text-[var(--sb-text)] transition-colors hover:bg-[var(--sb-surface-muted)]"
              >
                Parent / Teacher
              </Link>
            </CardFooter>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--sb-border-subtle)] bg-[var(--sb-surface)] py-[var(--sb-space-6)]">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-[var(--sb-space-2)] px-[var(--sb-space-4)] text-center text-[length:var(--sb-font-size-xs)] text-[var(--sb-text-subtle)] sm:flex-row sm:px-[var(--sb-space-6)] sm:text-left">
          <p>JU StudyBuddy</p>
          <p>AI-generated study aids should always be reviewed for accuracy.</p>
        </div>
      </footer>
    </div>
  );
}
