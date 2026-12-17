import { adminAuth } from "@/src/features/ingestion/admin-auth";

export async function GET(request: Request) {
  const auth = adminAuth();
  if (!auth) return new Response(null, { status: 404 });
  return auth.handler(request);
}
