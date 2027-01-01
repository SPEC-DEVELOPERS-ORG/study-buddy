import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetch } from "./client";

describe("apiFetch", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("prefixes API base URL and sends credentials include", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    const data = await apiFetch<{ ok: boolean }>("/api/health");
    expect(data).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/api\/health$/);
    expect(init?.credentials).toBe("include");
  });

  it("throws typed ApiError matching { error: { code, message } }", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          error: {
            code: "INVALID_CREDENTIALS",
            message: "Wrong login or password",
          },
        }),
        {
          status: 401,
          headers: { "content-type": "application/json" },
        },
      ),
    );

    await expect(apiFetch("/api/auth/login", { method: "POST" })).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof ApiError &&
        err.status === 401 &&
        err.code === "INVALID_CREDENTIALS" &&
        err.message === "Wrong login or password",
    );
  });

  it("does not force JSON content-type for FormData bodies", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ uploaded: true }), {
        status: 201,
        headers: { "content-type": "application/json" },
      }),
    );

    const form = new FormData();
    form.append("title", "Notes");
    await apiFetch("/api/materials/upload", { method: "POST", body: form });

    const headers = fetchMock.mock.calls[0][1]?.headers as Headers;
    expect(headers.has("Content-Type")).toBe(false);
  });

  it("returns undefined for 204 No Content responses", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 204 }),
    );
    const result = await apiFetch<void>("/api/test", { method: "DELETE" });
    expect(result).toBeUndefined();
  });
});
