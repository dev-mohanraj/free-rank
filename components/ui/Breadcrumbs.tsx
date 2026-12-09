import Link from "next/link";

interface BreadcrumbItem {
  href: string;
  label: string;
  current?: boolean;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav className={`text-xs text-text-1 mb-6 ${className ?? ""}`} aria-label="Breadcrumb">
      <ol className="flex items-center gap-1 flex-wrap">
        {items.map((item, index) => (
          <>
            {index > 0 && (
              <li aria-hidden="true" className="mx-1">
                /
              </li>
            )}
            <li>
              {item.current ? (
                <span
                  className="font-medium text-text-0 truncate max-w-[220px]"
                  aria-current="page"
                >
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} className="link">
                  {item.label}
                </Link>
              )}
            </li>
          </>
        ))}
      </ol>
    </nav>
  );
}
