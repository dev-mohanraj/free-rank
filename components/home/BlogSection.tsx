import Link from "next/link";

const BLOG_POSTS = [
  {
    tag: "GUIDE",
    title: "How to Build a Custom AI Workflow for Your Agency",
    image:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='225'%3E%3Crect fill='%23252525' width='400' height='225'/%3E%3Ctext x='50%25' y='50%25' fill='%23918fa1' font-family='Inter' font-size='18' dominant-baseline='middle' text-anchor='middle'%3ENeural Networks%3C/text%3E%3C/svg%3E",
  },
  {
    tag: "TRENDS",
    title: "10 AI Tools That Are Disrupting Creative Design in 2024",
    image:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='225'%3E%3Crect fill='%23252525' width='400' height='225'/%3E%3Ctext x='50%25' y='50%25' fill='%23918fa1' font-family='Inter' font-size='18' dominant-baseline='middle' text-anchor='middle'%3ERobotic Hand%3C/text%3E%3C/svg%3E",
  },
  {
    tag: "REVIEWS",
    title: "Is LLM Optimization the New SEO? An Honest Analysis",
    image:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='225'%3E%3Crect fill='%23252525' width='400' height='225'/%3E%3Ctext x='50%25' y='50%25' fill='%23918fa1' font-family='Inter' font-size='18' dominant-baseline='middle' text-anchor='middle'%3EData Streams%3C/text%3E%3C/svg%3E",
  },
];

export function BlogSection() {
  return (
    <section className="blog-section py-12 sm:py-16" aria-label="Latest insights">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-10">
          <div>
            <h2 className="section-title text-2xl font-bold text-text-0 mb-1 tracking-tight">
              Latest Insights
            </h2>
            <p className="section-description text-text-1">
              Stay ahead of the curve with our AI deep dives.
            </p>
          </div>
          <Link
            href="/blog"
            className="blog-link text-sm font-bold text-accent hover:text-accent-dim underline underline-offset-4"
          >
            Go to Blog
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BLOG_POSTS.map((post) => (
            <article key={post.title} className="blog-card group">
              <a href="#" className="block">
                <div className="blog-img-wrapper rounded-xl border border-border-0 overflow-hidden mb-3">
                  <img
                    alt={post.title}
                    className="blog-img w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                    src={post.image}
                  />
                </div>
                <span className="blog-tag inline-block text-xs font-bold text-accent uppercase tracking-wider mb-2">
                  {post.tag}
                </span>
                <h3 className="blog-title text-lg font-bold text-text-0 group-hover:text-accent transition-colors leading-tight">
                  {post.title}
                </h3>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
