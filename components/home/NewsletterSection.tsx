"use client";

export function NewsletterSection() {
  return (
    <section className="newsletter-section py-12 sm:py-16" aria-label="Newsletter">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className="newsletter-container rounded-xl border border-border-0 bg-surface-1 p-12 sm:p-16 text-center text-text-0 relative overflow-hidden"
        >
          <h2 className="newsletter-title text-2xl font-bold mb-3">
            Never Miss a New Tool
          </h2>
          <p className="newsletter-description text-text-1 mb-8 max-w-xl mx-auto leading-relaxed">
            Get a weekly digest of the hottest AI tools, news, and productivity hacks
            delivered straight to your inbox.
          </p>
          <form
            className="newsletter-form flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            action="/api/waitlist"
            method="POST"
          >
            <div className="flex-1">
              <label
                htmlFor="email"
                className="block text-xs font-bold text-text-1 mb-1.5 uppercase tracking-wider"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                required
                className="newsletter-input w-full"
              />
            </div>
            <button
              type="submit"
              className="btn-primary-custom whitespace-nowrap"
            >
              Subscribe
            </button>
          </form>
          <p className="mt-6 text-xs text-text-1 opacity-75">
            No spam, just pure AI goodness. Unsubscribe at any time.
          </p>
        </div>
      </div>
    </section>
  );
}
