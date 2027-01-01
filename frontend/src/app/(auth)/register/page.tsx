"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Select,
  type SelectOption,
} from "@/components/ui";
import { isApiError } from "@/lib/api";
import { register, resolvePostAuthTarget, type RegisterRole } from "../api";
import { getFieldErrors, registerSchema } from "../schemas";

const ROLE_OPTIONS: SelectOption[] = [
  { value: "STUDENT", label: "Student (High school or University)" },
  { value: "PARENT", label: "Parent / Guardian" },
  { value: "TEACHER", label: "Teacher" },
];

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
}

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RegisterRole>("STUDENT");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const parsed = registerSchema.safeParse({ name, email, password, role });
    if (!parsed.success) {
      setFieldErrors(getFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const { user } = await register(parsed.data);
      const destination = resolvePostAuthTarget(user.role);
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
        setServerError("Could not create your account. Please try again.");
      }
      setLoading(false);
    }
  }

  return (
    <Card padding="lg">
      <CardHeader>
        <CardTitle className="text-[length:var(--sb-font-size-2xl)]">
          Create an account
        </CardTitle>
        <CardDescription>
          Register as a student, parent, or teacher. Parents and teachers can create young learner accounts from their dashboard.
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
            label="Full name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Abel Kebede"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={fieldErrors.name}
            disabled={loading}
            required
          />

          <Input
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={fieldErrors.email}
            disabled={loading}
            required
          />

          <Input
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Create a strong password"
            helperText="At least 8 characters."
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

          <Select
            label="I am a"
            name="role"
            options={ROLE_OPTIONS}
            value={role}
            onValueChange={(nextValue) => {
              if (
                nextValue === "STUDENT" ||
                nextValue === "PARENT" ||
                nextValue === "TEACHER"
              ) {
                setRole(nextValue);
              }
            }}
            error={fieldErrors.role}
            disabled={loading}
            required
          />

          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={loading}
            className="mt-[var(--sb-space-2)]"
          >
            {loading ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <p className="mt-[var(--sb-space-5)] text-center text-[length:var(--sb-font-size-sm)] text-[var(--sb-text-muted)]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="sb-focus-ring rounded-[var(--sb-radius-xs)] font-semibold text-[var(--sb-primary)] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
