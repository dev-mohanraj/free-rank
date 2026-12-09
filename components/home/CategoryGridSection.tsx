import Link from "next/link";

const CATEGORIES = [
  { slug: "developer", name: "Developer Tools", icon: "⌨️" },
  { slug: "video", name: "Video Generation", icon: "🎬" },
  { slug: "image", name: "Image Generation", icon: "🖼️" },
  { slug: "agents", name: "AI Agents", icon: "🤖" },
];

export function CategoryGridSection() {
  return (
    <section className="py-8" aria-labelledby="categories-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="categories-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-6">
          Browse by Category
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="btn-link group flex items-center gap-2 bg-surface-1 border border-border-0 rounded-sm p-3 hover:bg-surface-2 hover:border-border-1 transition-colors"
            >
              <span className="text-xs">{cat.icon}</span>
              <span className="text-xs font-medium text-text-0 group-hover:text-brand transition-colors">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
