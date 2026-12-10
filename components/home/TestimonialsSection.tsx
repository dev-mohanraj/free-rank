const TESTIMONIALS = [
  {
    name: "Sarah Johnson",
    profession: "Product Designer",
    quote:
      "This directory has become my go-to for finding new tools. The categorization is perfect for my workflow.",
    image: "/assets/image/user/user-1.jpg",
  },
  {
    name: "Marcus Chen",
    profession: "Startup Founder",
    quote:
      "Found our entire AI stack here. The ratings and reviews are honest and incredibly helpful.",
    image: "/assets/image/user/user-2.jpg",
  },
  {
    name: "Elena Rodriguez",
    profession: "Marketing Director",
    quote:
      "Saves me hours of research every week. The 'New' section always has the latest game-changers.",
    image: "/assets/image/user/user-3.jpg",
  },
];

export function TestimonialsSection() {
  return (
    <section className="testimonials-section py-12 sm:py-16 border-y border-border-0" aria-label="Testimonials">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="section-title text-2xl font-bold text-text-0 mb-4 tracking-tight">
            Trusted by 10k+ Builders
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="testimonial-card rounded-xl border border-border-0 bg-surface-1 p-6 text-text-0"
            >
              <div className="flex items-center gap-3 mb-4">
                <img
                  alt={t.name}
                  className="testimonial-avatar w-12 h-12 rounded-full object-cover border border-border-0"
                  src={t.image}
                />
                <div>
                  <div className="user_name text-sm font-bold text-text-0">{t.name}</div>
                  <div className="user_profesion text-xs text-text-1">{t.profession}</div>
                </div>
              </div>
              <p className="testimonial-text text-sm text-text-1 italic leading-relaxed">
                &quot;{t.quote}&quot;
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
