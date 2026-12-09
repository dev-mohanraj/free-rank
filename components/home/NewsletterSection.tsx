"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function NewsletterSection() {
  return (
    <section className="py-8" aria-labelledby="newsletter-heading">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 id="newsletter-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-3">
          Stay Updated
        </h2>
        <p className="text-base text-text-1 mb-4">
          Weekly digest of free tier changes, new models, and savings opportunities.
        </p>
        <form
          className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
          action="/api/waitlist"
          method="POST"
        >
          <Label htmlFor="email">Email address</Label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="you@example.com"
            required
            className="flex-1 px-3 py-2 rounded-sm border border-border-0 bg-surface-0 text-text-0 placeholder-text-2 focus:outline-none focus:ring-1 focus:ring-brand"
          />
          <Button type="submit">Subscribe</Button>
        </form>
        <p className="text-xs text-text-2 mt-2">
          By subscribing, you agree to our Privacy Policy.
        </p>
      </div>
    </section>
  );
}
