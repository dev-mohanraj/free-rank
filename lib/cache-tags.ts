export const cacheTags = {
  entities: "entities",
  entity: (id: string) => `entity:${id}`,
  categories: "categories",
  category: (slug: string) => `category:${slug}`,
  providers: "providers",
  leaderboard: "leaderboard",
  leaderboardCategory: (slug: string) => `leaderboard:${slug}`,
  alternatives: (slug: string) => `alternatives:${slug}`,
  search: "search",
  snapshots: "snapshots",
  offers: "offers",
  offer: (id: string) => `offer:${id}`,
  settings: "settings",
  home: "home",
  calculator: "calculator",
  waitlist: "waitlist",
} as const;

export async function revalidateTagSafe(tag: string) {
  if (typeof window === "undefined") {
    // Server-side only
    const { revalidateTag } = await import("next/cache");
    revalidateTag(tag, "page");
  }
}