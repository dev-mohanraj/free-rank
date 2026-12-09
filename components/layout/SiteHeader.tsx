"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Search } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu";
import { ThemeToggle } from "./ThemeToggle";
import { NAV_CATEGORIES, NAV_LINKS } from "@/lib/nav";

export function SiteHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="site-container site-header-inner">
        <Link
          href="/"
          className="site-brand flex items-center gap-2 shrink-0"
          aria-label="FreeRank home"
        >
          <img
            src="/brand/freerank-icon.svg"
            width="28"
            height="28"
            alt=""
            className="block shrink-0"
          />
          <span className="font-semibold tracking-tight">
            Free<span className="text-brand">Rank</span>
          </span>
        </Link>

        <nav className="site-nav site-nav-desktop hidden md:flex items-center gap-4" aria-label="Main navigation">
          <NavigationMenu>
            <NavigationMenuList>
              {NAV_CATEGORIES.map((cat) => (
                <NavigationMenuItem key={cat.href}>
                  <NavigationMenuLink asChild href={cat.href}>
                    <a className="text-sm font-medium text-text-1 hover:text-brand transition-colors">
                      {cat.label}
                    </a>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
              <NavigationMenuItem>
                <NavigationMenuLink asChild href="/leaderboard">
                  <a className="text-sm font-medium text-brand">Leaderboard</a>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
          <Link
            href="/calculator"
            className="site-nav-cta shrink-0"
            aria-label="Build a free stack"
          >
            Build a free stack
          </Link>
        </nav>

        <div className="site-header-actions flex items-center gap-2">
          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-text-1 hover:text-brand hover:bg-surface-1 transition-colors"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>
          <ThemeToggle />
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-surface-0 text-text-0"
          role="dialog"
          aria-modal="true"
          aria-label="Main menu"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsMobileMenuOpen(false);
          }}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border-0">
            <span className="font-semibold text-brand">Menu</span>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="rounded-md p-2 text-text-1 hover:text-brand"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
            <h2 className="text-[0.65rem] font-semibold text-text-1 uppercase tracking-wider mb-3">
              Categories
            </h2>
            {NAV_CATEGORIES.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                className="block px-3 py-2.5 rounded-md text-sm font-medium text-text-0 hover:bg-surface-1 hover:text-brand transition-colors"
              >
                {cat.label}
              </Link>
            ))}
            <h2 className="text-[0.65rem] font-semibold text-text-1 uppercase tracking-wider mb-3 mt-6">
              Explore
            </h2>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`block px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  link.isCta
                    ? "bg-brand text-on-brand"
                    : "text-text-0 hover:bg-surface-1"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
