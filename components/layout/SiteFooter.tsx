import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-container site-footer-inner">
        <p>© 2026 Mohanraj Venkatachalam</p>
        <nav aria-label="Footer">
          <Link href="/categories">Categories</Link>
          <Link href="/compare">Compare</Link>
          <Link href="/changes">Changes</Link>
          <Link href="/methodology">Methodology</Link>
        </nav>
      </div>
    </footer>
  );
}
