const PRINCIPLES = [
  {
    title: "Free Score",
    description:
      "0–100 score based on free tier generosity, quality, limits, commercial rights, and community trust.",
  },
  {
    title: "Daily Re-rank",
    description: "Rankings update every day at 12:00 UTC. Full attribution for every change.",
  },
  {
    title: "Honest Comparisons",
    description: "Missing data shown as —, never zero. Differences highlighted, not buried.",
  },
];

export function WhyFreeRankSection() {
  return (
    <section className="py-8 bg-surface-1 border-y border-border-0" aria-labelledby="why-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="why-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-6">
          Why FreeRank?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PRINCIPLES.map((item, i) => (
            <div key={i} className="p-4 rounded border border-border-0 bg-surface-0">
              <h3 className="text-base font-semibold text-text-0 mb-1">{item.title}</h3>
              <p className="text-sm text-text-1">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
