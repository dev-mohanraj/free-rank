"use client";

import * as React from "react";
import { cn } from "cn";
import { BookOpen, Clock, Link as LinkIcon, ExternalLink } from "lucide-react";

interface SourceStampProps {
  source?: string | null;
  sourceUrl?: string | null;
  verifiedAt?: string | Date | null;
  className?: string;
}

export function SourceStamp({
  source,
  sourceUrl,
  verifiedAt,
  className,
}: SourceStampProps) {
  const hasSource = Boolean(source && sourceUrl);
  const dateLabel =
    verifiedAt === null || verifiedAt === undefined
      ? null
      : new Date(verifiedAt).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });

  if (!hasSource && !dateLabel) {
    return null;
  }

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-md border px-2.5 py-1 bg-surface-1 text-[0.6rem] font-mono",
        className
      )}
    >
      {dateLabel && (
        <span className="flex items-center gap-1 text-text-1">
          <Clock className="size-3.5 opacity-50" />
          Verified {dateLabel}
        </span>
      )}
      {hasSource && sourceUrl && (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-brand hover:text-brand-hover underline underline-offset-4"
        >
          <LinkIcon className="size-3.5" />
          {source}
        </a>
      )}
    </div>
  );
}

export interface VerdictCalloutProps {
  title: string;
  body: string;
  variant?: "info" | "warn" | "good" | "bad";
  className?: string;
}

export function VerdictCallout({
  title,
  body,
  variant = "info",
  className,
}: VerdictCalloutProps) {
  const variants: Record<string, string> = {
    info: "border-info text-info bg-info/5",
    warn: "border-warning text-warning bg-warning/5",
    good: "border-success text-success bg-success/5",
    bad: "border-destructive text-destructive bg-destructive/5",
  };

  return (
    <div
      className={cn(
        "rounded-md border p-3 text-[0.75rem]",
        variants[variant],
        className
      )}
    >
      <div className="flex items-start gap-2">
        <div className="mt-0.5 shrink-0">{variantIcon(variant)}</div>
        <div>
          <div className="font-semibold text-text-0">{title}</div>
          <div className="mt-0.5 text-text-1">{body}</div>
        </div>
      </div>
    </div>
  );
}

function variantIcon(variant: string) {
  const icons: Record<string, React.ReactNode> = {
    info: <BookOpen className="size-4 text-info" />,
    warn: <span className="size-4 text-warning">⚠</span>,
    good: <span className="size-4 text-success">✓</span>,
    bad: <span className="size-4 text-destructive">✕</span>,
  };
  return icons[variant] ?? icons.info;
}
