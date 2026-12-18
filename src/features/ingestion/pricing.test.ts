import { expect, it } from "vitest";
import { monitorPricing, savedPricing, pricingSchema } from "./pricing";

it("keeps failures distinct from pricing changes and redirects", async () => {
  const results = await monitorPricing(async input => {
    const host = new URL(String(input)).hostname;
    if (host === "claude.com") return new Response("Free Try Claude $0 Free for everyone Try Claude Limited usage every 5 hours and every week");
    if (host === "chatgpt.com") return new Response("<script>" + "Free".repeat(80) + "</script>");
    if (host === "cursor.com") return Object.defineProperty(new Response("Free"), "url", { value: "https://grok.com/pricing" });
    if (host === "github.com") throw new Error("Timeout");
    if (host === "grok.com") return new Response("Unavailable", { status: 503 });
    return new Response("Paid access only ".repeat(8));
  });
  expect(Object.fromEntries(results.map(row => [row.source, row.status]))).toEqual({
    ElevenLabs: "Review changes", Tavily: "Review changes", Firecrawl: "Review changes",
    Descript: "Review changes", Grammarly: "Review changes",
    Claude: "Matches baseline", ChatGPT: "Unreadable", Cursor: "Redirected",
    "GitHub Copilot": "Unavailable", Grok: "Unavailable", "Gemini API": "Review changes",
  });
});

it("reads the prior registry without accepting a partial or reordered new batch", async () => {
  const rows = await monitorPricing(async () => new Response("No evidence ".repeat(12)));
  expect(pricingSchema.parse(rows)).toHaveLength(11);
  expect(savedPricing.parse(rows.slice(0, 6))).toHaveLength(6);
  expect(pricingSchema.safeParse(rows.slice(0, 6)).success).toBe(false);
  expect(savedPricing.safeParse(rows.slice(0, 8)).success).toBe(false);
  expect(savedPricing.safeParse([...rows].reverse()).success).toBe(false);
});
