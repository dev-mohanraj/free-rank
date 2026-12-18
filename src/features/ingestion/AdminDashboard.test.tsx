import { beforeEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AdminDashboard } from "./AdminDashboard";
import { RefreshMonitor } from "./RefreshMonitor";
import { currentAdmin } from "./admin-auth";
import { monitorData } from "@/db/refresh";
import { catalogDesk } from "@/db/publication";

vi.mock("@/lib/admin", () => ({ adminConfig: () => ({}) }));
vi.mock("./admin-auth", () => ({ currentAdmin: vi.fn() }));
vi.mock("./admin-candidates", () => ({ candidates: async () => [] }));
vi.mock("./admin-actions", () => ({ signIn: vi.fn(), signOut: vi.fn(), manage: vi.fn() }));
vi.mock("@/db/publication", () => ({ catalogDesk: vi.fn() }));
vi.mock("@/db/refresh", () => ({ monitorData: vi.fn() }));

beforeEach(() => {
  vi.mocked(catalogDesk).mockResolvedValue({ entries: [], recent: [] });
});

it("keeps private data out of signed-out responses", async () => {
  vi.mocked(currentAdmin).mockResolvedValue(null);
  const html = renderToStaticMarkup(await AdminDashboard({ params: { view: "monitor" } }));
  expect(html).toContain("Continue with Google");
  expect(catalogDesk).not.toHaveBeenCalled();
  expect(monitorData).not.toHaveBeenCalled();
});

it("shows operational navigation to viewers and editing controls to administrators", async () => {
  for (const role of ["admin", "viewer"] as const) {
    vi.mocked(currentAdmin).mockResolvedValue({ role, id: "test", email: "test@example.org" });
    const html = renderToStaticMarkup(await AdminDashboard({ params: {} }));
    expect(html).toContain("Operations");
    expect(html).toContain("Refresh status");
    expect(html.includes("Scout assistant")).toBe(role === "admin");
    expect(html.includes("Monetization")).toBe(role === "admin");
    expect(html.includes("+ New listing")).toBe(role === "admin");
  }
});

it("reports failed refreshes separately and hides raw feed data", async () => {
  vi.mocked(monitorData).mockResolvedValue([{ status: "failed", startedAt: new Date(0),
    finishedAt: new Date(1000), summary: { sources: { GitHub: "failed" }, missing: [],
      alerts: [], ranked: 0, unranked: [], privateField: "sensitive feed" } }]);
  const html = renderToStaticMarkup(await RefreshMonitor());
  expect(html).toContain("Failed attempts");
  expect(html).toContain("GitHub");
  expect(html).toContain("Out of 1 recent attempts");
  expect(html).not.toContain("sensitive feed");
});
