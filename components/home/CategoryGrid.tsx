import Link from "next/link";
import type { Category } from "@/lib/schemas";

const countFormat = new Intl.NumberFormat("en");
const tones: Record<string, string> = {
  developer: "text-success", chat: "text-warning", text: "text-accent",
  video: "text-warning",
  image: "text-info",
  agents: "text-danger",
};

function CategoryArtwork({ slug }: { slug: string }) {
  const layers = Array.from({ length: 9 }, (_, index) => index);
  return (
    <svg aria-hidden="true" viewBox="0 0 240 144" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      className={`h-20 w-28 shrink-0 motion-safe:transition-transform motion-safe:group-hover:scale-105 ${tones[slug] ?? "text-accent"}`}>
      {slug === "chat" ? (
        <g strokeWidth="5">
          <path d="M32 25H156V96H85L59 119V96H32Z" fill="var(--surface-2)" />
          <path d="M97 54H203V115H181V132L159 115H97Z" fill="var(--surface-1)" />
          <path d="M124 85h1m23 0h1m23 0h1" strokeWidth="10"/>
        </g>
      ) : slug === "text" ? (
        <g transform="rotate(8 120 72)" strokeWidth="4">
          <rect x="64" y="14" width="116" height="116" rx="14" className="fill-accent-bg"/>
          <path d="M85 41h72M85 62h55M85 83h38M85 104h48" />
          <path d="M136 88l47-50 14 14-48 50-19 5Z" className="fill-surface-1"/>
        </g>
      ) : slug === "developer" ? (
        <g transform="translate(34 36) skewY(-7)">
          {layers.map(i => <rect key={i} x={i * 4} y={-i * 2} width="140" height="90" rx="8"
            className="fill-surface-1" />)}
          <path d="M32 5H172M44 -5h1m8 0h1m8 0h1M57 23l18 14-18 14m27 0h33" strokeWidth="4" />
        </g>
      ) : slug === "video" ? (
        <>
          {layers.map(i => <rect key={i} x={21 + i * 9} y={26 - i} width="126" height="92" rx="12"
            transform={`rotate(${i * 3 - 12} 120 72)`} className="fill-surface-1" />)}
          <path d="M140 45v52l42-26Z" fill="currentColor" />
        </>
      ) : slug === "image" ? (
        <>
          <circle cx="158" cy="48" r="30" fill="currentColor" />
          {layers.map(i => <path key={i} d={`M14 ${108 + i * 3} 86 ${23 + i * 8} 137 ${86 + i * 4} 177 ${55 + i * 7} 226 ${108 + i * 3}`}
            className="fill-surface-1" />)}
        </>
      ) : (
        <g transform="translate(120 72)">
          {[0, 60, 120].map(angle => (
            <g key={angle} transform={`rotate(${angle})`}>
              <ellipse rx="70" ry="26" />
              <circle cx="70" r="6" fill="currentColor" />
              <circle cx="-70" r="6" className="fill-surface-1" />
            </g>
          ))}
          <path d="M0-18Q2-2 18 0Q2 2 0 18Q-2 2-18 0Q-2-2 0-18Z" fill="currentColor" />
        </g>
      )}
    </svg>
  );
}

type CategoryGridProps = { categories: (Category & { count: number; examples: {slug: string; name: string}[] })[] };

export function CategoryGrid({ categories }: CategoryGridProps) {
  if (!categories.length) return <p>No categories available yet.</p>;

  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${categories.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
      {categories.map(({ id, slug, name, description, count, examples }) => (
        <article key={id} className="flex min-w-0 flex-col rounded-2xl border border-border-1 bg-surface-1 p-5 hover:border-accent">
          <Link href={`/categories/${slug}`} className="group flex flex-1 flex-col">
            <span className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-text-1">{countFormat.format(count)} {count === 1 ? "entry" : "entries"}</span>
              <CategoryArtwork slug={slug} />
            </span>
            <h3 className="flex justify-between gap-2 text-xl font-bold tracking-tight text-text-0 group-hover:text-accent">
              {name}<span aria-hidden="true" className="text-accent">↗</span>
            </h3>
            {description && <span className="mt-2 text-sm text-text-1">{description}</span>}
          </Link>
          <ul className="mt-4 divide-y divide-border-0 border-t border-border-1 text-sm">
            {examples.map(item => <li key={item.slug}>
              <Link className="flex justify-between gap-2 py-2 font-medium text-text-1 hover:text-accent" href={"/models/" + item.slug}>
                <span className="wrap-anywhere">{item.name}</span><span aria-hidden="true">→</span>
              </Link>
            </li>)}
          </ul>
        </article>
      ))}
    </div>
  );
}
