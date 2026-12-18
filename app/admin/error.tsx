"use client";

export default function AdminError({ retry }: { retry: () => void }) {
  return (
    <main className="site-container py-16">
      <h1 className="text-3xl font-bold">The editorial desk is unavailable.</h1>
      <p className="my-4">Check the latest decision before retrying a save.</p>
      <button className="button button-primary" onClick={retry}>Reload review</button>
    </main>
  );
}
