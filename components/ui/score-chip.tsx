"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const scoreChipVariants = cva(
  "inline-flex items-center justify-center gap-1 rounded-md border px-2.5 py-0.5 font-mono font-medium transition-colors",
  {
    variants: {
      variant: {
        excellent: "border-brand text-brand bg-brand/10",
        good: "border-brand text-brand bg-brand/10",
        fair: "border-warning text-warning bg-warning/10",
        poor: "border-destructive text-destructive bg-destructive/10",
        neutral: "border-border text-muted-foreground",
      },
      size: {
        default: "h-7 text-[0.65rem] px-2.5",
        sm: "h-6 text-[0.55rem] px-2",
      },
    },
    defaultVariants: {
      variant: "neutral",
      size: "default",
    },
  }
);

export interface ScoreChipProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof scoreChipVariants> {
  score?: number | null;
  hideSlash?: boolean;
}

export function ScoreChip({
  className,
  variant,
  size,
  score,
  hideSlash = false,
  ...props
}: ScoreChipProps) {
  const computedVariant =
    variant ??
    (score === null || score === undefined
      ? "neutral"
      : score >= 90
      ? "excellent"
      : score >= 75
      ? "good"
      : score >= 60
      ? "fair"
      : "poor");

  return (
    <span
      {...props}
      className={cn(scoreChipVariants({ variant: computedVariant, size }), className)}
    >
      {score === null || score === undefined ? "—" : score}
      {!hideSlash && <span className="text-[0.5rem] opacity-60">/100</span>}
    </span>
  );
}
