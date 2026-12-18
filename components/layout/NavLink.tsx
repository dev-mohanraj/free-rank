"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, label }: { href: string; label: string }) {
  const path = usePathname();
  return <Link href={href} className="site-nav-link"
    aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}>{label}</Link>;
}
