import { describe, expect, it } from "vitest";
import { getHomePathForRole, isPathAllowedForRole } from "./api";
import {
  emailLoginSchema,
  getFieldErrors,
  registerSchema,
  youngLoginSchema,
} from "./schemas";

describe("auth schemas", () => {
  it("validates email login and lowercases email", () => {
    const result = emailLoginSchema.safeParse({
      email: "  Student@JU.edu ",
      password: "secret",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("student@ju.edu");
    }
  });

  it("rejects invalid email and empty password with field errors", () => {
    const result = emailLoginSchema.safeParse({ email: "bad", password: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = getFieldErrors(result.error);
      expect(errors.email).toBeTruthy();
      expect(errors.password).toBeTruthy();
    }
  });

  it("validates young learner username login", () => {
    expect(
      youngLoginSchema.safeParse({ username: "lina_star", password: "1234" }).success,
    ).toBe(true);
    expect(
      youngLoginSchema.safeParse({ username: "ab", password: "1234" }).success,
    ).toBe(false);
  });

  it("allows only STUDENT, PARENT, and TEACHER on register", () => {
    expect(
      registerSchema.safeParse({
        name: "Abel",
        email: "abel@ju.edu",
        password: "password123",
        role: "STUDENT",
      }).success,
    ).toBe(true);
    expect(
      registerSchema.safeParse({
        name: "Kid",
        email: "kid@ju.edu",
        password: "password123",
        role: "YOUNG_LEARNER",
      }).success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({
        name: "Admin",
        email: "admin@ju.edu",
        password: "password123",
        role: "ADMIN",
      }).success,
    ).toBe(false);
  });
});

describe("role redirects", () => {
  it("maps every role to its home destination", () => {
    expect(getHomePathForRole("STUDENT")).toEqual({
      href: "/student",
      external: false,
    });
    expect(getHomePathForRole("YOUNG_LEARNER")).toEqual({
      href: "/young",
      external: false,
    });
    expect(getHomePathForRole("PARENT")).toEqual({
      href: "/parent-teacher",
      external: false,
    });
    expect(getHomePathForRole("TEACHER")).toEqual({
      href: "/parent-teacher",
      external: false,
    });
    const admin = getHomePathForRole("ADMIN");
    expect(admin.external).toBe(true);
    expect(admin.href).toMatch(/^http/);
  });

  it("validates allowed route areas per role", () => {
    expect(isPathAllowedForRole("/student", "STUDENT")).toBe(true);
    expect(isPathAllowedForRole("/student/subjects", "STUDENT")).toBe(true);
    expect(isPathAllowedForRole("/young", "STUDENT")).toBe(false);
    expect(isPathAllowedForRole("/young/lessons", "YOUNG_LEARNER")).toBe(true);
    expect(isPathAllowedForRole("/parent-teacher", "PARENT")).toBe(true);
    expect(isPathAllowedForRole("/parent-teacher/children", "TEACHER")).toBe(true);
    expect(isPathAllowedForRole("/student", "PARENT")).toBe(false);
    expect(isPathAllowedForRole("/student", "ADMIN")).toBe(false);
  });
});
