export const categorySlugToBadgeClass: Record<string, string> = {
  developer: "dev",
  video: "video",
  image: "image",
  agents: "agents",
};

export function catClass(slug: string): string {
  return categorySlugToBadgeClass[slug] ?? "dev";
}
