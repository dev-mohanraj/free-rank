import Link from "next/link";

const CATEGORIES = [
  { slug: "developer", name: "Developer" },
  { slug: "video", name: "Video" },
  { slug: "image", name: "Image" },
  { slug: "agents", name: "Agents" },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden py-12 sm:py-16 lg:py-20" aria-label="Hero">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10 relative">
        <div className="text-center max-w-2xl mx-auto">
          <p className="inline-flex items-center gap-1.5 rounded border border-border-0 bg-surface-0 px-2 py-0.5 text-[0.6rem] font-bold text-brand uppercase tracking-tighter mb-6 block">
            Free AI directory
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight tracking-tight text-text-0 mb-4">
            Replace Paid AI with <span className="text-brand">Free Models &amp; Tools</span>
          </h1>
          <p className="text-base text-text-1 mb-8 max-w-xl mx-auto leading-relaxed">
            Daily re-ranked directory of free AI models and tools. Compare free tiers,
            limits, commercial rights, and performance — no login required.
          </p>

          {/* Search */}
          <div className="search-box max-w-md mx-auto mb-8 relative">
            <input
              type="text"
              id="searchInput"
              className="search-input w-full"
              placeholder="Search AI tools…"
            />
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-1 pointer-events-none"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </div>

          {/* Category pills */}
          <div className="tags flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="tag inline-block"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
