import { expect, it } from "vitest";
import { adminConfig, decisionSchema, roleFor } from "./admin";

const settings = {
  BETTER_AUTH_URL: "http://localhost:3000", BETTER_AUTH_SECRET: "x".repeat(32),
  GOOGLE_CLIENT_ID: "client", GOOGLE_CLIENT_SECRET: "mock",
  ADMIN_EMAILS: " Editor@example.com, second@example.com ",
  ADMIN_VIEWER_EMAILS: "Reader@example.com",
  DATABASE_URL: "postgresql://localhost/test",
};

it("requires complete settings and a secure origin outside local development", () => {
  for (const override of [{ GOOGLE_CLIENT_SECRET: "" }, { ADMIN_EMAILS: "" }, { ADMIN_EMAILS: "*" },
    { BETTER_AUTH_SECRET: "short" }, { BETTER_AUTH_URL: "http://example.com" }, { DATABASE_URL: "" }]) {
    expect(adminConfig({ ...settings, ...override })).toBeNull();
  }
});

it("grants roles only to exact verified addresses and rechecks revocation", () => {
  const config = adminConfig(settings);
  if (!config) throw new Error("Invalid fixture");
  expect(roleFor(config, "EDITOR@example.com", true)).toBe("admin");
  expect(roleFor(config, "reader@example.com", true)).toBe("viewer");
  expect(roleFor(config, "editor@example.com", false)).toBeNull();
  expect(roleFor(config, "editor@example.com.fake", true)).toBeNull();
  expect(roleFor({ ...config, ADMIN_EMAILS: [] }, "editor@example.com", true)).toBeNull();
});

it("rejects publication and ignores client-provided actor identity", () => {
  const request = { identity: "a".repeat(64), previousId: "0", decision: "Held", actorId: "spoof" };
  expect(decisionSchema.parse(request)).not.toHaveProperty("actorId");
  expect(decisionSchema.safeParse({ ...request, decision: "Published" }).success).toBe(false);
});
