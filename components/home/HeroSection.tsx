const CATEGORIES = [
  "All",
  "Ai-Chatbots",
  "Writing",
  "Image Generation",
  "Video Generation",
  "Voice & Audio",
  "Code Generation",
  "Marketing",
  "Social Media",
  "Design",
  "Data Analysis",
  "Education",
  "SEO",
  "Automation",
  "Summarization",
  "Translation",
  "Research",
  "Business",
  "Music Generation",
  "Productivity",
  "Assistants",
];

export function HeroSection() {
  return (
    <section className="hero relative overflow-hidden py-12 sm:py-16 lg:py-20" aria-label="Hero">
      {/* Background decorations */}
      <div className="blur-orb orb-1" aria-hidden="true" />
      <div className="blur-orb orb-2" aria-hidden="true" />

      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 z-10 text-center">
        <p className="badge-ai mb-6 block">1000+ AI tools directory</p>
        <h1 className="hero-title text-4xl sm:text-5xl lg:text-6xl font-bold text-text-0 tracking-tight mb-4">
          Discover the <span className="text-accent">Best AI Tools</span>
        </h1>
        <p className="hero-subtitle text-lg text-text-1 mb-8 max-w-2xl mx-auto leading-relaxed">
          Find the perfect AI tools for your workflow. Browse, compare, and discover
          cutting-edge AI solutions trusted by professionals worldwide.
        </p>

        {/* Search */}
        <div className="search-box max-w-md mx-auto mb-8">
          <input
            type="text"
            id="searchInput"
            className="search-input"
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

        {/* Category tags */}
        <div className="tags flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`tag ${
                cat === "All" ? "active" : ""
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
