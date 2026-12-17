import Image from "next/image";
import { isDemoMode } from "@/lib/env";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

const navigation = [
  ["/categories", "Categories"],
  ["/leaderboard", "Rankings"],
  ["/compare", "Compare"],
  ["/state", "Report"],
  ["/changes", "Changes"],
] as const;

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-container site-header-inner">
        <Link
          href="/"
          className="site-brand flex items-center gap-2"
          aria-label="FreeRank home"
        >
          <Image
            sizes="28px"
            src="/brand/freerank-icon.svg"
            width="28"
            height="28"
            alt=""
            className="block"
          />
          <span className="font-semibold tracking-tight">
            Free<span className="text-accent">Rank</span>
          </span>
        </Link>
        <nav className="site-nav site-nav-desktop" aria-label="Main navigation">
          {navigation.map(([href, label]) => (
            <Link key={href} href={href} className="site-nav-link">
              {label}
            </Link>
          ))}

          <Link href="/calculator" className="site-nav-cta">
            Build a free stack
          </Link>
        </nav>
        <div className="site-header-actions">
          <Link href="/calculator" className="site-nav-cta mobile-calculator">Calculator</Link>
          <ThemeToggle />
        </div>
      </div>
      <nav className="site-nav-mobile" aria-label="Quick navigation">
        {navigation.map(([href, label]) => (
          <Link key={href} href={href}>{label}</Link>
        ))}
      </nav>
      {isDemoMode && (
        <p className="border-t border-border-0 bg-surface-1 px-3 py-1 text-center text-xs text-text-1">
          <strong className="text-accent">Demo</strong> · Rankings and limits use mock data.
        </p>
      )}
    </header>
  );
}
