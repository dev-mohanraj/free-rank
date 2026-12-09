import Link from "next/link";
import type { Offer } from "@/lib/schemas";
import { getOfferIdForUrl } from "@/lib/offers";

interface ExternalLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  offers?: Offer[];
}

/**
 * Renders an outbound link through /go/[offerId] when a matching offer exists,
 * otherwise renders a direct link with sponsored/nofollow/noopener.
 * Never leaks raw vendor URLs as followed links.
 */
export function ExternalLink({
  href,
  children,
  className,
  offers,
}: ExternalLinkProps) {
  const offerId = offers ? getOfferIdForUrl(href, offers) : null;
  return (
    <Link
      href={offerId ? `/go/${offerId}` : href}
      target="_blank"
      rel="sponsored nofollow noopener"
      className={className}
    >
      {children}
    </Link>
  );
}
