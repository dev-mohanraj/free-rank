"use client";

import Link from "next/link";
import { useState } from "react";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/tools", label: "Tools" },
  { href: "/categories", label: "Categories" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
] as const;

const MOBILE_MENU_SVG = (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const CLOSE_SVG = (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export function SiteHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <header
        className="sticky top-0 z-50 border-b border-border-0 bg-surface-0/80 backdrop-blur-md transition-colors"
        aria-label="Site header"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between h-16" aria-label="Main navigation">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2" aria-label="FreeRank home">
                <img
                  src="/brand/freerank-icon.svg"
                  width="28"
                  height="28"
                  alt=""
                  className="block"
                />
                <span className="font-semibold tracking-tight text-text-0">
                  Free<span className="text-accent">Rank</span>
                </span>
              </Link>
            </div>

            <div className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    link.href === "/" ? "text-accent" : "text-text-1 hover:text-accent"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <ThemeToggle />
              <Link href="/submit" className="btn-primary-custom">
                Submit Tool
              </Link>
            </div>

            <button
              type="button"
              className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-text-1 hover:text-accent hover:bg-surface-1 transition-colors"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-label="Open menu"
            >
              {MOBILE_MENU_SVG}
            </button>
          </nav>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-surface-0 text-text-0"
          role="dialog"
          aria-modal="true"
          aria-label="Main menu"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsMobileMenuOpen(false);
            }
          }}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border-0">
            <span className="font-semibold text-accent">Menu</span>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="rounded-md p-2 text-text-1 hover:text-accent"
              aria-label="Close menu"
            >
              {CLOSE_SVG}
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`block px-3 py-3 rounded-md text-sm font-medium transition-colors ${
                  link.href === "/" ? "text-accent bg-surface-1" : "text-text-0 hover:bg-surface-1 hover:text-accent"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-4 flex flex-col gap-2">
              <Link href="/login" className="btn-outline-custom w-full">
                Log In
              </Link>
              <Link href="/submit" className="btn-primary-custom w-full">
                Submit Tool
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
