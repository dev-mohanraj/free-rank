import Link from "next/link";

interface SiteFooterProps {
  extraLinks?: React.ReactNode;
}

const SOCIAL_ICONS = [
  { label: "Globe", svg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>` },
  { label: "At", svg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M16 8h5a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z"/></svg>` },
  { label: "Rocket", svg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7.5 15.5l5 3.5L12 14v-6.5l6.5-4.5V17l-4.5-3-5 3.5z"/><path d="M5.5 8l2 2 1.5-1"/></svg>` },
];

const FOOTER_LINKS: Record<string, string[]> = {
  Navigation: ["Browse Tools", "Submit AI", "Pricing Guide"],
  Legal: ["Privacy Policy", "Terms of Service", "Support"],
};

export function SiteFooter({ extraLinks }: SiteFooterProps = {}) {
  return (
    <footer className="border-t border-border-0 bg-surface-0 pt-12 pb-8" role="contentinfo">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-3" aria-label="FreeRank home">
              <img
                src="/brand/freerank-icon.svg"
                width="28"
                height="28"
                alt=""
                className="block"
              />
              <span className="font-semibold tracking-tight text-text-0">
                Free<span className="text-accent">Rank</span>
              </span>
            </Link>
            <p className="footer-desc text-sm text-text-1 mb-4">
              Curating the future of work and creativity, one tool at a time.
            </p>
            <div className="social-icons flex gap-3">
              {SOCIAL_ICONS.map((icon) => (
                <span
                  key={icon.label}
                  className="text-text-1"
                  dangerouslySetInnerHTML={{ __html: icon.svg }}
                  aria-label={icon.label}
                />
              ))}
            </div>
          </div>
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title} className="col-span-1 md:col-span-1">
              <h4 className="footer-title text-xs font-bold text-text-1 uppercase tracking-wider mb-4">
                {title}
              </h4>
              <ul className="footer-links space-y-3">
                {links.map((label) => (
                  <li key={label}>
                    <Link
                      href="#"
                      className="text-xs text-text-1 hover:text-accent transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-1 md:col-span-2">
            <h4 className="footer-title text-xs font-bold text-text-1 uppercase tracking-wider mb-4">
              Community
            </h4>
            <p className="footer-desc text-sm text-text-1 mb-3">
              Join our Discord community of 5,000+ AI enthusiasts.
            </p>
            <button className="btn-discord inline-flex items-center justify-center gap-2 border border-border-0 bg-surface-1 rounded text-text-1 text-xs font-semibold px-4 py-2 hover:text-accent-dim transition-colors">
              Join Discord
            </button>
          </div>
        </div>

        <div className="footer-copyright pt-6 border-t border-border-0 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-text-2">
          <p>© 2026 Mohanraj Venkatachalam. All rights reserved.</p>
          <p>
            FreeRank is a product of <strong className="text-text-0">FreeIndex Media</strong>. Free Score methodology is
            open; data CC BY 4.0.
          </p>
        </div>
      </div>
    </footer>
  );
}
