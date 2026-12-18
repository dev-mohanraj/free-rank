import { afterEach, expect, it, vi } from "vitest";
import { GET } from "./route";

afterEach(() => { vi.unstubAllEnvs(); });

it("serves only the authorized plain text record", async () => {
  vi.stubEnv("DATA_MODE", "db");
  vi.stubEnv("ADS_PROVIDER", "adsense");
  vi.stubEnv("ADSENSE_CLIENT_ID", "ca-pub-5105483461754735");
  vi.stubEnv("ADSENSE_VERIFY", "false");
  expect(GET().status).toBe(404);
  vi.stubEnv("ADSENSE_VERIFY", "true");
  const response = GET();
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/plain");
  expect(await response.text()).toBe("google.com, pub-5105483461754735, DIRECT, f08c47fec0942fa0\n");
});
