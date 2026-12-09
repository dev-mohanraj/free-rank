"use client";

import Link from "next/link";

export function HeroSection() {
  return (
    <section className="py-12 sm:py-16 lg:py-20" aria-labelledby="hero-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h1
            id="hero-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-semibold leading-tight tracking-tight text-text-0 mb-3"
          >
            Replace Paid AI with <span className="text-brand">Free Models &amp; Tools</span>
          </h1>
          <p className="text-base text-text-1 mb-6 max-w-xl mx-auto leading-relaxed">
            Daily re-ranked directory of free AI models and tools. Compare free tiers,
            limits, commercial rights, and performance — no login required.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
            <Link
              href="/calculator"
              className="inline-flex items-center justify-center px-4 py-2 rounded-sm bg-brand text-on-brand text-xs font-semibold hover:bg-brand-hover transition-colors w-full sm:w-auto"
            >
              Calculate Your Savings
            </Link>
            <Link
              href="/leaderboard"
              className="inline-flex items-center justify-center px-4 py-2 rounded-sm border border-border-0 text-text-0 text-xs font-medium hover:bg-surface-1 transition-colors w-full sm:w-auto"
            >
              View Leaderboard
            </Link>
          </div>
          <p className="text-sm text-text-2">
            Updated daily at 12:00 UTC&nbsp;•&nbsp;No account needed
          </p>
        </div>
      </div>
    </section>
  );
}
