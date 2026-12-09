import Link from "next/link";

interface CategoryBadgeProps {
  slug: string;
  name: string;
  className?: string;
}

export function CategoryBadge({
  slug,
  name,
  className,
}: CategoryBadgeProps) {
  return (
    <span
      className={`badge badge-category-${slug} ${className ?? ""}`}
    >
      {name}
    </span>
  );
}
