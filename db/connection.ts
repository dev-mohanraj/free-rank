// Shared by Next.js, Drizzle Kit and the seed command. Never log credentials.
export function connectionUrl(value: string | undefined): string {
  if (!value || !URL.canParse(value)) throw new Error("A PostgreSQL DATABASE_URL is required");
  const url = new URL(value);
  if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.hostname || url.pathname.length <= 1) {
    throw new Error("Expected a PostgreSQL connection URL with a database name");
  }
  if (url.hostname.endsWith(".neon.tech")) {
    const mode = url.searchParams.get("sslmode");
    if (mode && !["require", "verify-full"].includes(mode)) {
      throw new Error("Neon requires a TLS connection");
    }
    url.searchParams.set("sslmode", "verify-full");
  }
  return url.toString();
}
