"use client";

import Link from "next/link";

export default function CatalogError({ retry }: { retry: () => void }) {
  return (
    <main className="site-container py-16">
      <h1 className="text-3xl font-bold">The catalog couldn’t load.</h1>
      <p className="my-4">Try again or return to the directory.</p>
      <button className="button button-primary" onClick={retry}>Try again</button>
      <Link className="ml-4 underline" href="/categories">Browse categories</Link>
    </main>
  );
}
