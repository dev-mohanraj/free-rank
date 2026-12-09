import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

const categories = [
  ["/categories/developer", "Developer"],
  ["/categories/video", "Video"],
  ["/categories/image", "Image"],
  ["/categories/agents", "Agents"],
] as const;

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-container site-header-inner">
        <Link href="/" className="site-brand" aria-label="FreeModelIndex home">
          FreeModelIndex
        </Link>
        <nav className="site-nav site-nav-desktop" aria-label="Main navigation">
          {categories.map(([href, label]) => (
            <Link key={href} href={href} className="site-nav-link">
              {label}
            </Link>
          ))}
          <Link href="/leaderboard" className="site-nav-link">
            Leaderboard
          </Link>
          <Link href="/calculator" className="site-nav-cta">
            Build a free stack
          </Link>
        </nav>
        <div className="site-header-actions">
          <ThemeToggle />
        </div>
      </div>
      <nav className="site-nav-mobile" aria-label="Quick navigation">
        <Link href="/leaderboard">Explore</Link>
        <Link href="/categories/developer">Categories</Link>
        <Link href="/calculator">Calculator</Link>
        <Link href="/changes">Changes</Link>
      </nav>
    </header>
  );
}
