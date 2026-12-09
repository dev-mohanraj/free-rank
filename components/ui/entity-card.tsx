"use client";

import Link from "next/link";
import * as React from "react";
import { cn } from "cn";
import { BookOpen, Link as LinkIcon, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScoreChip } from "@/components/ui/score-chip";

interface EntityCardProps {
  entity: {
    id: string;
    slug: string;
    name: string;
    shortDescription?: string | null;
    category?: { slug?: string | null; name?: string | null } | null;
    freeScore?: number | null;
    license?: string | null;
    website?: string | null;
    repoUrl?: string | null;
  };
  className?: string;
}

export function EntityCard({ entity, className }: EntityCardProps) {
  return (
    <article
      className={cn(
        "group rounded-md border border-border-0 bg-surface-1 text-text-0 transition-colors hover:border-brand/50 hover:bg-surface-2",
        className
      )}
    >
      <Link
        href={`/models/${entity.slug}`}
        className="block h-full p-4"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="text-[0.6rem]">
              {entity.category?.name ?? "—"}
            </Badge>
            <ScoreChip score={entity.freeScore} size="sm" />
          </div>

          <h3 className="font-semibold text-text-0 leading-tight group-hover:text-brand transition-colors">
            {entity.name}
          </h3>

          {entity.shortDescription && (
            <p className="text-[0.75rem] text-text-1 line-clamp-2 leading-relaxed">
              {entity.shortDescription}
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            {entity.license && (
              <span className="inline-flex items-center gap-1 rounded border border-border-0 bg-surface-0 px-2 py-0.5 text-[0.6rem] text-text-1 font-mono">
                {entity.license}
              </span>
            )}
            {entity.website && (
              <a
                href={entity.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded border border-border-0 bg-surface-0 px-2 py-0.5 text-[0.6rem] text-brand hover:text-brand-hover hover:bg-brand/5 transition-colors"
              >
                <LinkIcon className="size-3.5" />
                Website
              </a>
            )}
            {entity.repoUrl && (
              <a
                href={entity.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded border border-border-0 bg-surface-0 px-2 py-0.5 text-[0.6rem] text-brand hover:text-brand-hover hover:bg-brand/5 transition-colors"
              >
                <ExternalLink className="size-3.5" />
                Repo
              </a>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
