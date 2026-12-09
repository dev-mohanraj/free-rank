export const NAV_CATEGORIES = [
  { href: "/categories/developer", label: "Developer", slug: "developer" },
  { href: "/categories/video", label: "Video", slug: "video" },
  { href: "/categories/image", label: "Image", slug: "image" },
  { href: "/categories/agents", label: "Agents", slug: "agents" },
] as const;

export interface NavLink {
  href: string;
  label: string;
  isCta?: boolean;
}

export const NAV_LINKS: NavLink[] = [
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/calculator", label: "Build a free stack", isCta: true },
];
