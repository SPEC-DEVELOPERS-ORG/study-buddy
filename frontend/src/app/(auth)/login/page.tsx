import { Suspense } from "react";
import type { Metadata } from "next";
import { Card, Skeleton } from "@/components/ui";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign in | JU StudyBuddy",
  description: "Sign in to your JU StudyBuddy account.",
};

function LoginFormFallback() {
  return (
    <Card padding="lg" className="flex flex-col gap-[var(--sb-space-4)]">
      <Skeleton shape="text" width="45%" height="1.75rem" />
      <Skeleton shape="text" lines={2} />
      <Skeleton shape="rect" height="2.5rem" />
      <Skeleton shape="rect" height="2.5rem" />
      <Skeleton shape="rect" height="3rem" />
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFormFallback />}>
      <LoginForm />
    </Suspense>
  );
}
