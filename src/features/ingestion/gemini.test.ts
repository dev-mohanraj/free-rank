import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { entities } from "@/data/seed";
import { currentAdmin } from "./admin-auth";
import { askGemini } from "./admin-actions";

const read = vi.hoisted(() => vi.fn());
vi.mock("./admin-auth", () => ({ currentAdmin: vi.fn() }));
vi.mock("@/lib/repo/factory", () => ({ getRepository: () => ({ getPublishedEntities: read }) }));

const actor = { id: "editor", email: "editor@example.org", role: "admin" as const };
const request = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.stubEnv("AI_PROVIDER", "gemini");
  vi.stubEnv("GEMINI_API_KEY", "test-only-key");
  vi.stubGlobal("fetch", request);
  vi.mocked(currentAdmin).mockResolvedValue(actor);
  read.mockResolvedValue([{ ...entities[0], isPublished: true, name: "Public listing" },
    { ...entities[0], isPublished: false, name: "Secret draft" }]);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  vi.restoreAllMocks();
});

it("blocks anonymous users, viewers, disabled access and sensitive prompts before fetching", async () => {
  for (const account of [null, { ...actor, role: "viewer" as const }]) {
    vi.mocked(currentAdmin).mockResolvedValueOnce(account);
    expect(await askGemini("Review coding tools")).toContain("Administrator");
  }
  for (const prompt of ["", "x".repeat(501), "editor@example.org", "AQ.sample", "https://example.org"]) {
    expect(await askGemini(prompt)).toContain("public question");
  }
  vi.stubEnv("GEMINI_API_KEY", "");
  expect(await askGemini("What is free?")).toContain("off");
  expect(read).not.toHaveBeenCalled();
  expect(request).not.toHaveBeenCalled();
});

it("sends only public fields and keeps local review available on errors", async () => {
  let now = Date.now();
  vi.spyOn(Date, "now").mockImplementation(() => now);
  request.mockResolvedValueOnce(Response.json({ candidates: [{ finishReason: "STOP",
    content: { parts: [{ thought: true, text: "hidden" }, { text: "Catalog answer" }] } }] }));
  expect(await askGemini("Which tools?")).toBe("Catalog answer");
  const [url, init] = request.mock.calls[0];
  expect(String(url)).not.toContain("test-only-key");
  expect(init?.body).toContain("Public listing");
  for (const omitted of [actor.email, "test-only-key", "Secret draft", entities[0].id]) {
    expect(init?.body).not.toContain(omitted);
  }
  expect(await askGemini("Again")).toContain("wait");
  now += 6000;
  request.mockResolvedValueOnce(new Response(null, { status: 429 }));
  expect(await askGemini("Again")).toContain("usage limit");
  now += 6000;
  request.mockRejectedValueOnce(new Error("private error"));
  expect(await askGemini("Again")).toContain("local review");
  now += 6000;
  request.mockResolvedValueOnce(Response.json({ candidates: [] }));
  expect(await askGemini("Again")).toContain("local review");
});
