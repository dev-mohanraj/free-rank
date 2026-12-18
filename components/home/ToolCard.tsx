"use client";

import Link from "next/link";

interface ToolCardProps {
  category: string;
  title: string;
  description: string;
  freeScore: number;
  slug: string;
}

export function ToolCard({ category, title, description, freeScore, slug }: ToolCardProps) {
  return (
    <article
      className="rounded-xl border border-border-0 bg-surface-1 p-5 text-text-0 transition-colors hover:border-brand/50 hover:bg-surface-2"
    >
      <div className="flex items-center justify-between mb-3">
        <span
          className="inline-flex items-center gap-1 rounded border border-border-0 bg-surface-0 px-2 py-0.5 text-[0.6rem] font-medium text-brand uppercase tracking-tighter"
        >
          {category}
        </span>
        <div className="flex gap-1.5">
          <button
            className="p-1 rounded border border-border-0 bg-surface-0 text-text-1 hover:text-brand transition-colors"
            aria-label="Bookmark"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
          <button
            className="p-1 rounded border border-border-0 bg-surface-0 text-text-1 hover:text-brand transition-colors"
            aria-label="Share"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 5H5l-1 4 4 4 5-2 5 2 4-4-1-4z" />
              <path d="M11 16v3a1 1 0 0 0 1 1h3" />
            </svg>
          </button>
        </div>
      </div>

      <Link href={`/models/${slug}`} className="block">
        <h3 className="text-base font-semibold text-text-0 mb-1.5 leading-tight group-hover:text-brand transition-colors">
          {title}
        </h3>
        <p className="text-sm text-text-1 mb-4 line-clamp-2">{description}</p>
      </Link>

      <div className="flex items-center justify-between pt-3 border-t border-border-0">
        <Link
          href={`/models/${slug}`}
          className="text-xs font-bold text-brand hover:text-brand-hover transition-colors flex items-center gap-1"
        >
          View details
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M13 2L6 2v4h14V2l-7 7 7 7h-4v4H6l7-7z" />
          </svg>
        </Link>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1 rounded border border-brand/20 bg-brand/5 px-2 py-0.5 text-[0.6rem] font-bold text-brand"
          >
            FREE
          </span>
          <span className="text-xs font-mono font-bold text-brand">{freeScore}</span>
        </div>
      </div>
    </article>
  );
}
