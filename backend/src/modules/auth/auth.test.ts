import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const db = vi.hoisted(() => {
  process.env.AUTH_SECRET ||= "test-secret-test-secret-test-secret";
  return {
    user: { findUnique: vi.fn(), findFirst: vi.fn(), create: vi.fn(), update: vi.fn() },
  };
});
vi.mock("../../lib/prisma", () => ({ prisma: db }));

import { app } from "../../app";
import { assertCanViewChild } from "../../middleware/auth";
import { hashPassword, verifyPassword } from "./password";
import { signSession, verifySession } from "./session";
import type { Role } from "../../types";

const cookie = async (role: Role) => `sb_session=${await signSession({ userId: "u1", role })}`;

const user = { id: "u1", name: "Sam", email: "sam@test.com", username: null, role: "STUDENT" };

beforeEach(() => vi.resetAllMocks());

describe("password and session", () => {
  it("hashes and verifies", async () => {
    const hash = await hashPassword("secret123");
    expect(await verifyPassword("secret123", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });

  it("round-trips a token", async () => {
    const token = await signSession({ userId: "u1", role: "STUDENT" as Role });
    expect(await verifySession(token)).toEqual({ userId: "u1", role: "STUDENT" });
  });
});

describe("access rules", () => {
  it("returns 401 when logged out", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("returns 403 for a student on admin routes", async () => {
    db.user.findUnique.mockResolvedValue({ role: "STUDENT", isActive: true });
    const res = await request(app)
      .get("/api/admin/users")
      .set("Cookie", await cookie("STUDENT" as Role));
    expect(res.status).toBe(403);
  });

  it("stops an admin deactivating themselves", async () => {
    db.user.findUnique.mockResolvedValue({ role: "ADMIN", isActive: true });
    const res = await request(app)
      .patch("/api/admin/users/u1")
      .set("Cookie", await cookie("ADMIN" as Role))
      .send({ isActive: false });
    expect(res.status).toBe(403);
  });

  it("allows only the right guardian", async () => {
    db.user.findUnique.mockResolvedValue({ guardianId: "p1" });
    await expect(
      assertCanViewChild({ userId: "p1", role: "PARENT" as Role }, "c1"),
    ).resolves.toBeUndefined();
    await expect(
      assertCanViewChild({ userId: "p2", role: "PARENT" as Role }, "c1"),
    ).rejects.toThrow();
  });
});

describe("auth endpoints", () => {
  it("registers a student", async () => {
    db.user.findUnique.mockResolvedValue(null);
    db.user.create.mockResolvedValue(user);
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Sam", email: "sam@test.com", password: "secret123", role: "STUDENT" });
    expect(res.status).toBe(201);
    expect(res.headers["set-cookie"]).toBeDefined();
  });

  it("logs in without leaking the hash", async () => {
    db.user.findUnique.mockResolvedValue({
      ...user,
      isActive: true,
      passwordHash: await hashPassword("secret123"),
    });
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "sam@test.com", password: "secret123" });
    expect(res.status).toBe(200);
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it("returns the current user", async () => {
    db.user.findUnique.mockResolvedValue({ role: "STUDENT", isActive: true });
    db.user.findFirst.mockResolvedValue(user);
    const res = await request(app)
      .get("/api/auth/me")
      .set("Cookie", await cookie("STUDENT" as Role));
    expect(res.status).toBe(200);
  });
});
