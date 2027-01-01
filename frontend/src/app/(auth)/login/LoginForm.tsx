"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircleIcon,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EyeIcon,
  EyeOffIcon,
  Input,
} from "@/components/ui";
import { isApiError } from "@/lib/api";
import { login, resolvePostAuthTarget } from "../api";
import { emailLoginSchema, getFieldErrors, youngLoginSchema } from "../schemas";

interface FieldErrors {
  identifier?: string;
  password?: string;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pathway = searchParams.get("pathway");
  const isKidHint = pathway === "young";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const trimmedIdentifier = identifier.trim();
    const isEmailAttempt = !isKidHint && trimmedIdentifier.includes("@");

    const parsedPayload = isEmailAttempt
      ? emailLoginSchema.safeParse({ email: trimmedIdentifier, password })
      : youngLoginSchema.safeParse({ username: trimmedIdentifier, password });

    if (!parsedPayload.success) {
      const errors = getFieldErrors(parsedPayload.error);
      setFieldErrors({
        identifier: errors.email ?? errors.username ?? (trimmedIdentifier ? undefined : "Enter your email address or username."),
        password: errors.password,
      });
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const { user } = await login(parsedPayload.data);
      const destination = resolvePostAuthTarget(user.role, searchParams.get("next"));

      if (destination.external) {
        window.location.assign(destination.url);
        return;
      }

      router.push(destination.url);
      router.refresh();
    } catch (error) {
      if (isApiError(error)) {
        setServerError(error.message);
      } else {
        setServerError("Could not sign in. Please try again.");
      }
      setLoading(false);
    }
  }

  return (
    <Card variant={isKidHint ? "kid" : "default"} padding="lg">
      <CardHeader>
        <CardTitle className="text-[length:var(--sb-font-size-2xl)]">
          {isKidHint ? "Welcome back, explorer!" : "Sign in"}
        </CardTitle>
        <CardDescription>
          {isKidHint
            ? "Use the username and password your parent or teacher gave you."
            : "Students, parents, and teachers use email. Young learners use their username."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {serverError && (
          <div
            role="alert"
            className="mb-[var(--sb-space-4)] flex items-start gap-[var(--sb-space-2)] rounded-[var(--sb-radius-md)] border border-[var(--sb-danger-border)] bg-[var(--sb-danger-soft)] px-[var(--sb-space-3)] py-[var(--sb-space-3)] text-[length:var(--sb-font-size-sm)] text-[var(--sb-danger-soft-fg)]"
          >
            <AlertCircleIcon width={18} height={18} className="mt-0.5 shrink-0 text-[var(--sb-danger)]" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[var(--sb-space-4)]">
          <Input
            variant={isKidHint ? "kid" : "default"}
            label={isKidHint ? "Username" : "Email or username"}
            name="identifier"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={isKidHint ? "e.g. kiddo" : "you@example.com or username"}
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            error={fieldErrors.identifier}
            disabled={loading}
            required
          />

          <Input
            variant={isKidHint ? "kid" : "default"}
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={fieldErrors.password}
            disabled={loading}
            required
            rightElement={
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="sb-focus-ring inline-flex h-8 w-8 items-center justify-center rounded-[var(--sb-radius-xs)] text-[var(--sb-text-subtle)] hover:bg-[var(--sb-surface-muted)] hover:text-[var(--sb-text)]"
              >
                {showPassword ? <EyeOffIcon width={16} height={16} /> : <EyeIcon width={16} height={16} />}
              </button>
            }
          />

          <Button
            variant={isKidHint ? "kid" : "default"}
            type="submit"
            size="lg"
            fullWidth
            loading={loading}
            className="mt-[var(--sb-space-2)]"
          >
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <p className="mt-[var(--sb-space-5)] text-center text-[length:var(--sb-font-size-sm)] text-[var(--sb-text-muted)]">
          New to JU StudyBuddy?{" "}
          <Link
            href="/register"
            className="sb-focus-ring rounded-[var(--sb-radius-xs)] font-semibold text-[var(--sb-primary)] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
