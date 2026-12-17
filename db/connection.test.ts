import { expect, it } from "vitest";
import { connectionUrl } from "./connection";

it("requires a PostgreSQL target and rejects insecure Neon configuration", () => {
  for (const url of [undefined, "http://example.org/db", "postgres://localhost", "postgres://test.neon.tech/db?sslmode=disable"]) {
    expect(() => connectionUrl(url)).toThrow();
  }
});

it("preserves Neon pooler and channel binding settings while verifying TLS", () => {
  const url = new URL(connectionUrl("postgresql://ep-test-pooler.example.neon.tech/free?sslmode=require&channel_binding=require"));
  expect(url.hostname).toBe("ep-test-pooler.example.neon.tech");
  expect(url.searchParams.get("channel_binding")).toBe("require");
  expect(url.searchParams.get("sslmode")).toBe("verify-full");
  expect(connectionUrl("postgres://localhost/freerank_test")).toBe("postgres://localhost/freerank_test");
});
