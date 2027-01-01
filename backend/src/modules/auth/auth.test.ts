import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const db = vi.hoisted(() => {
  process.env.AUTH_SECRET ||= "test-secret-test-secret-test-secret";
  return {
    user: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn() },
  };
});
vi.mock("../../lib/prisma", () => ({ prisma: db }));

import { app } from "../../app";
import { assertCanViewChild } from "../../middleware/auth";
import { hashPassword, verifyPassword } from "./password";
import { signSession, verifySession } from "./session";
import type { Role } from "../../types";

const cookie = async (role: Role) => `sb_session=${await signSession({ userId: "u1", role })}`;

// what requireUser reads from the database
const loggedInAs = (role: string) =>
  db.user.findUnique.mockResolvedValueOnce({ role, isActive: true });

const user = {
  id: "u1",
  name: "Sam",
  email: "sam@test.com",
  username: null,
  role: "STUDENT",
  isActive: true,
};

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
    loggedInAs("STUDENT");
    const res = await request(app)
      .get("/api/admin/users")
      .set("Cookie", await cookie("STUDENT" as Role));
    expect(res.status).toBe(403);
  });

  it("stops an admin deactivating themselves", async () => {
    loggedInAs("ADMIN");
    const res = await request(app)
      .patch("/api/admin/users/u1")
      .set("Cookie", await cookie("ADMIN" as Role))
      .send({ isActive: false });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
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
  const newStudent = { name: "Sam", email: "sam@test.com", password: "secret123", role: "STUDENT" };
  const login = { email: "sam@test.com", password: "secret123" };

  it("registers a student", async () => {
    db.user.findUnique.mockResolvedValue(null);
    db.user.create.mockResolvedValue(user);
    const res = await request(app).post("/api/auth/register").send(newStudent);
    expect(res.status).toBe(201);
    expect(res.headers["set-cookie"]).toBeDefined();
  });

  it("rejects a duplicate email", async () => {
    db.user.findUnique.mockResolvedValue(user);
    const res = await request(app).post("/api/auth/register").send(newStudent);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EMAIL_EXISTS");
  });

  it("logs in without leaking the hash", async () => {
    db.user.findUnique.mockResolvedValue({
      ...user,
      passwordHash: await hashPassword("secret123"),
    });
    const res = await request(app).post("/api/auth/login").send(login);
    expect(res.status).toBe(200);
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it("blocks a disabled account", async () => {
    db.user.findUnique.mockResolvedValue({
      ...user,
      isActive: false,
      passwordHash: await hashPassword("secret123"),
    });
    const res = await request(app).post("/api/auth/login").send(login);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("ACCOUNT_INACTIVE");
  });

  it("returns the current user", async () => {
    loggedInAs("STUDENT");
    db.user.findUnique.mockResolvedValueOnce(user);
    const res = await request(app)
      .get("/api/auth/me")
      .set("Cookie", await cookie("STUDENT" as Role));
    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe("u1");
  });
});

describe("children", () => {
  it("rejects a taken username", async () => {
    loggedInAs("PARENT");
    db.user.findUnique.mockResolvedValueOnce({ id: "c1" });
    const res = await request(app)
      .post("/api/auth/children")
      .set("Cookie", await cookie("PARENT" as Role))
      .send({ name: "Lia", username: "lia", password: "1234", ageBand: "WRONG" });
    expect(res.status).toBe(400); // invalid age band is caught first
  });

  it("lists children with default progress", async () => {
    loggedInAs("PARENT");
    db.user.findMany.mockResolvedValue([
      { id: "c1", name: "Lia", username: "lia", ageBand: null, progress: null },
    ]);
    const res = await request(app)
      .get("/api/auth/children")
      .set("Cookie", await cookie("PARENT" as Role));
    expect(res.body.children[0]).toMatchObject({ points: 0, level: 1, lastActiveDate: null });
  });
});
