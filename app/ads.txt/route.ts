import { adsTxt } from "@/lib/advertising";

export const dynamic = "force-dynamic";

export function GET() {
  const record = adsTxt();
  return new Response(record, {
    status: record ? 200 : 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
