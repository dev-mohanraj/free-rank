"use client";

import Link from "next/link";

interface ToolCardProps {
  brand: string;
  brandColor: "primary" | "success" | "warning" | "info" | "danger";
  title: string;
  description: string;
  price: "free" | "paid";
  rating: number;
  href: string;
}

const BRAND_ICONS: Record<string, string> = {
  primary: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg>`,
  success: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12c0-4.71-3.1-8.62-7.23-9.49-0.47-0.1-0.97-0.1-1.44 0C10.1 3.38 7 7.29 7 12c0 4.07 2.5 7.54 5.88 8.96 0.47 0.2 0.97 0.2 1.44 0C17.5 19.54 20 16.07 20 12z"/></svg>`,
  warning: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>`,
  info: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3 3 3 0 0 0 3-3V4a3 3 0 0 0-3-3z"/></svg>`,
  danger: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
};

const BRAND_TEXT: Record<string, string> = {
  primary: "text-accent",
  success: "text-success",
  warning: "text-warning",
  info: "text-info",
  danger: "text-danger",
};

export function ToolCard({
  brand,
  brandColor,
  title,
  description,
  price,
  rating,
  href,
}: ToolCardProps) {
  const isFree = price === "free";
  const badgeVariant = isFree ? "badge-green" : "badge-blue";
  const priceLabel = isFree ? "free" : "Paid";

  return (
    <article
      className="card group"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span
            className={`p-1.5 rounded border border-border-0 bg-surface-0 ${BRAND_TEXT[brandColor]}`}
            dangerouslySetInnerHTML={{ __html: BRAND_ICONS[brandColor] }}
          />
          <span className={`text-sm font-bold ${BRAND_TEXT[brandColor]}`}>{brand}</span>
        </div>
        <div className="flex gap-1">
          <button
            className="action-btn p-1 rounded border border-border-0 bg-surface-0 text-text-1 hover:text-accent-dim transition-colors"
            aria-label="Bookmark"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
          <button
            className="action-btn p-1 rounded border border-border-0 bg-surface-0 text-text-1 hover:text-accent-dim transition-colors"
            aria-label="Share"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 5H5l-1 4 4 4 5-2 5 2 4-4-1-4z" />
              <path d="M11 16v3a1 1 0 0 0 1 1h3" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex-1">
        <Link
          href={href}
          className="block"
        >
          <h3 className="text-base font-bold text-text-0 group-hover:text-accent transition-colors mb-1 leading-tight">
            {title}
          </h3>
          <p className="text-sm text-text-1 mb-4 line-clamp-2">{description}</p>
        </Link>

        <div className="flex items-center justify-between pt-3 border-t border-border-0">
          <Link
            href={href}
            className="text-xs font-bold text-accent hover:text-accent-dim transition-colors flex items-center gap-1"
          >
            View details
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M13 2L6 2v4h14V2l-7 7 7 7h-4v4H6l7-7z" />
            </svg>
          </Link>
          <div className="flex items-center gap-2">
            <span className={`badge ${badgeVariant} text-xs`}>{priceLabel}</span>
            <span className="text-xs font-bold text-text-0">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mr-1">
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5" className="text-warning"/><path d="M1 12h4m8 0 4-4-4 4M4 16L3.5 15.5M4 10.5L3.5 11M14.5 4.5L14 4M14.5 11L14 12M14 12L15 13" className="text-warning"/><path d="M17 16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v2z" className="text-warning"/>
              </svg>
              {rating.toFixed(1)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
