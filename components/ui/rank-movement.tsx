"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const rankMovementVariants = cva(
  "inline-flex items-center gap-1 font-mono font-medium",
  {
    variants: {
      direction: {
        up: "text-up",
        down: "text-down",
        flat: "text-muted-foreground",
      },
      size: {
        default: "text-[0.65rem]",
        sm: "text-[0.55rem]",
      },
    },
    defaultVariants: {
      direction: "flat",
      size: "default",
    },
  }
);

const ICONS: Record<"up" | "down" | "flat", React.ElementType> = {
  up: TrendingUp,
  down: TrendingDown,
  flat: Minus,
};

export interface RankMovementProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof rankMovementVariants> {
  value?: number | null;
  hideIcon?: boolean;
}

export function RankMovement({
  className,
  direction,
  size,
  value,
  hideIcon = false,
  ...props
}: RankMovementProps) {
  const computedDirection =
    direction ??
    (value === null || value === undefined
      ? "flat"
      : value > 0
      ? "up"
      : value < 0
      ? "down"
      : "flat");
  const Icon = ICONS[computedDirection];

  const label =
    value === null || value === undefined
      ? "—"
      : value > 0
      ? `+${value}`
      : value < 0
      ? `${value}`
      : "0";

  return (
    <span
      {...props}
      className={cn(rankMovementVariants({ direction: computedDirection, size }), className)}
    >
      {!hideIcon && <Icon className={cn("size-3.5", { "mr-1": !hideIcon })} />}
      {label}
    </span>
  );
}
