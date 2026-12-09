interface SiteFooterProps {
  extraLinks?: React.ReactNode;
}

export function SiteFooter({ extraLinks }: SiteFooterProps = {}) {
  return (
    <footer className="bg-surface-1 border-t border-border-0 py-4" role="contentinfo">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-text-2">
        <p>© 2026 Mohanraj Venkatachalam. All rights reserved.</p>
        {extraLinks && <p className="mt-1">{extraLinks}</p>}
      </div>
    </footer>
  );
}
