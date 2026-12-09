"use client";

import * as React from "react";
import { cn } from "cn";
import { Check, X, Shield, Clock, Plug, Link as LinkIcon, ExternalLink, BookOpen } from "lucide-react";

interface FreeTierFact {
  label: string;
  value: string | null;
  source?: string | null;
  sourceUrl?: string | null;
  asOf?: string | Date | null;
  icon?: React.ReactNode;
}

interface FreeTierMatrixProps {
  facts: FreeTierFact[];
  className?: string;
}

const ICONS: Record<string, React.ReactNode> = {
  commercial: <Shield className="size-4" />,
  watermark: <Clock className="size-4" />,
  local: <Shield className="size-4" />,
  api: <Plug className="size-4" />,
};

export function FreeTierMatrix({ facts, className }: FreeTierMatrixProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 sm:grid-cols-2 gap-3 text-[0.75rem]",
        className
      )}
    >
      {facts.map((fact, index) => {
        const hasValue = fact.value !== null && fact.value !== undefined && fact.value !== "";
        const displayValue = hasValue ? fact.value : "—";
        const isPositive =
          fact.value !== null &&
          fact.value !== undefined &&
          fact.value !== "" &&
          fact.value !== "—";

        return (
          <div
            key={index}
            className={cn(
              "rounded border border-border-0 bg-surface-1 p-3",
              isPositive ? "border-brand/30 bg-brand/5" : "border-border/50"
            )}
          >
            <div className="flex items-center gap-1.5 mb-1.5">
              {fact.icon ?? ICONS[fact.label.toLowerCase()] ?? (
                <BookOpen className="size-4 text-muted-foreground" />
              )}
              <span className="font-medium text-text-0">{fact.label}</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span
                className={cn(
                  "font-mono font-semibold",
                  isPositive
                    ? "text-text-0"
                    : "text-text-1"
                )}
              >
                {displayValue}
              </span>
              {fact.source && fact.sourceUrl && (
                <a
                  href={fact.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[0.55rem] text-brand hover:text-brand-hover underline underline-offset-4"
                >
                  <LinkIcon className="size-3" />
                  {fact.source}
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface FreeTierRowProps {
  label: string;
  freeValue: string | null;
  paidValue: string | null;
  source?: string | null;
  sourceUrl?: string | null;
}

export function FreeTierRow({
  label,
  freeValue,
  paidValue,
  source,
  sourceUrl,
}: FreeTierRowProps) {
  return (
    <div className="grid grid-cols-3 gap-3 px-3 py-2 border-b border-border-0/50 text-[0.75rem] last:border-0">
      <span className="font-medium text-text-0">{label}</span>
      <div className="col-span-2 flex items-end gap-2 text-right">
        <span
          className={cn(
            "font-mono font-semibold",
            freeValue ? "text-text-0" : "text-text-1"
          )}
        >
          {freeValue ?? "—"}
        </span>
        {paidValue && (
          <>
            <span className="text-text-2 opacity-60">→</span>
            <span className="font-mono font-semibold text-text-1">
              {paidValue}
            </span>
          </>
        )}
      </div>
      {source && sourceUrl && (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[0.55rem] text-brand hover:text-brand-hover underline underline-offset-4 col-span-3"
        >
          <LinkIcon className="size-3" /> {source}
        </a>
      )}
    </div>
  );
}
