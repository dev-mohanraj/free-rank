import { beforeAll, afterAll, afterEach, vi } from "vitest";
import { server } from "./src/mocks/node";

beforeAll(() => server.listen());
afterAll(() => server.close());
afterEach(() => {
  server.resetHandlers();
  vi.clearAllMocks();
});