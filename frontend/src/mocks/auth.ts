import type { AgeBand, Role } from "@/types";

export interface AuthUser {
  id: string;
  name: string;
  email: string | null;
  username: string | null;
  role: Role;
  ageBand: AgeBand | null;
  isActive: boolean;
  createdAt?: string;
}

export const MOCK_USERS: Record<string, AuthUser> = {
  "student@example.com": {
    id: "mock-student-1",
    name: "Abel Kebede",
    email: "student@example.com",
    username: null,
    role: "STUDENT",
    ageBand: null,
    isActive: true,
    createdAt: "2027-01-01T08:00:00.000Z",
  },
  "parent@example.com": {
    id: "mock-parent-1",
    name: "Hanna Tesfaye",
    email: "parent@example.com",
    username: null,
    role: "PARENT",
    ageBand: null,
    isActive: true,
    createdAt: "2027-01-01T08:00:00.000Z",
  },
  "teacher@example.com": {
    id: "mock-teacher-1",
    name: "Dawit Bekele",
    email: "teacher@example.com",
    username: null,
    role: "TEACHER",
    ageBand: null,
    isActive: true,
    createdAt: "2027-01-01T08:00:00.000Z",
  },
  "admin@example.com": {
    id: "mock-admin-1",
    name: "Admin User",
    email: "admin@example.com",
    username: null,
    role: "ADMIN",
    ageBand: null,
    isActive: true,
    createdAt: "2027-01-01T08:00:00.000Z",
  },
  kiddo: {
    id: "mock-young-1",
    name: "Lina Dawit",
    email: null,
    username: "kiddo",
    role: "YOUNG_LEARNER",
    ageBand: "AGE_8_10",
    isActive: true,
    createdAt: "2027-01-01T08:00:00.000Z",
  },
};

function delay(ms = 350): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function mockLogin(input: {
  email?: string;
  username?: string;
  password: string;
}): Promise<{ user: AuthUser }> {
  await delay();
  const key = (input.email ?? input.username ?? "").trim().toLowerCase();
  const found = MOCK_USERS[key];

  if (!found || input.password.length === 0) {
    throw new Error("Wrong login or password");
  }

  return { user: found };
}

export async function mockRegister(input: {
  name: string;
  email: string;
  password: string;
  role: "STUDENT" | "PARENT" | "TEACHER";
}): Promise<{ user: AuthUser }> {
  await delay();
  const email = input.email.trim().toLowerCase();

  if (MOCK_USERS[email]) {
    throw new Error("Email is already registered");
  }

  const user: AuthUser = {
    id: `mock-${Date.now()}`,
    name: input.name.trim(),
    email,
    username: null,
    role: input.role,
    ageBand: null,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  return { user };
}

export async function mockLogout(): Promise<{ ok: true }> {
  await delay(150);
  return { ok: true };
}

export async function mockGetMe(): Promise<{ user: AuthUser }> {
  await delay(200);
  return { user: MOCK_USERS["student@example.com"] };
}
