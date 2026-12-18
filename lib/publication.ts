import { z } from "zod";

export const sections = {
  text: "Text generation", chat: "AI assistants", developer: "Developer Tools",
  image: "Image Generation", video: "Video Generation", audio: "Audio", agents: "AI Agents",
  search: "Search and research", writing: "Writing", productivity: "Productivity",
};
const slug = z.string().max(128).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const source = z.string().trim().url().max(2048).refine(value => {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password;
});
export const draftSchema = z.object({
  slug, kind: z.enum(["model", "tool"]), name: z.string().trim().min(1).max(256),
  category: z.enum(["text", "chat", "developer", "image", "video", "audio", "agents", "search", "writing", "productivity"]),
  provider: z.string().trim().min(1).max(128),
  providerSlug: slug.max(64), hosting: z.enum(["cloud-only", "downloadable", "inbuilt"]),
  details: z.string().trim().min(1).max(2000), source,
  website: source, license: z.string().trim().max(128).default(""),
});
export type Draft = z.infer<typeof draftSchema>;
export type Candidate = Draft & { identity: string; status: string; eligible: boolean; curated: boolean };
export const selection = z.object({
  identity: z.string().regex(/^[a-f0-9]{64}$/),
  previousId: z.number().int().nonnegative().max(2147483647),
});
export const discoveryEvidence = z.object({
  source: z.enum(["Models.dev", "Ollama"]),
  sourceUrl: source,
  route: z.string().min(1).max(1024),
  provider: z.string().min(1),
  name: z.string().min(1),
  asOf: z.string().datetime(),
  ingestedAt: z.string().datetime(),
}).strict().refine(row => Date.parse(row.asOf) <= Date.parse(row.ingestedAt) &&
  (row.source === "Models.dev" ? row.sourceUrl === "https://models.dev/api.json" && row.route.startsWith("models.dev/") :
    row.sourceUrl === "https://ollama.com/library" && row.route.startsWith("ollama.com/library/")));
export type DiscoveryEvidence = z.infer<typeof discoveryEvidence>;
export const changeSchema = z.object({
  action: z.enum(["Approved", "Pending", "Held", "Published", "Unpublished", "Archived", "Restored", "Edited", "Created"]),
  selections: z.array(selection).max(20),
  draft: draftSchema.optional(),
  evidence: discoveryEvidence.optional(),
}).refine(value => {
  const count = value.selections.length;
  if (value.evidence && (value.action !== "Created" || value.draft?.kind !== "model")) return false;
  if (value.action === "Created") return count === 0 && !!value.draft;
  if (value.action === "Edited") return count === 1 && !!value.draft;
  return !value.draft && (count === 1 || (value.action === "Approved" && count > 1)) &&
    new Set(value.selections.map(s => s.identity)).size === count;
});
export type Change = z.infer<typeof changeSchema>;
export type State = "Published" | "Archived" | "Held" | "Approved" | "Pending";
export function allowed(state: State, action: Change["action"], eligible: boolean) {
  if (state === "Published") return action === "Unpublished";
  if (state === "Archived") return action === "Restored";
  if (action === "Published") return state === "Approved" && eligible;
  if (action === "Approved") return eligible && state !== "Approved";
  return ["Pending", "Held", "Archived", "Edited"].includes(action) && action !== state;
}
