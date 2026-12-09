import { getRepository } from "@/lib/repo/factory";
import { NextRequest, NextResponse } from "next/server";
import { redirect } from "next/navigation";

const ALLOWED_HOSTS = [
  "openrouter.ai",
  "huggingface.co",
  "runwayml.com",
  "pika.art",
  "midjourney.com",
  "langchain.com",
];

function isAllowedHost(url: string): boolean {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    return ALLOWED_HOSTS.some((allowed) => hostname === allowed || hostname.endsWith(`.${allowed}`));
  } catch {
    return false;
  }
}

function getClientCountry(request: NextRequest): string | undefined {
  const cfCountry = request.headers.get("cf-ipcountry");
  if (cfCountry && cfCountry.length === 2) return cfCountry;
  const vcCountry = request.headers.get("x-vercel-ip-country");
  if (vcCountry && vcCountry.length === 2) return vcCountry;
  return undefined;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ offerId: string }> }
) {
  const { offerId } = await params;
  const repository = getRepository();

  const offer = await repository.getOfferById(offerId);

  if (!offer || !offer.isActive) {
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  }

  if (!isAllowedHost(offer.url)) {
    console.warn(`[/go] Blocked redirect to disallowed host: ${offer.url}`);
    return NextResponse.json({ error: "Invalid redirect target" }, { status: 400 });
  }

  const country = getClientCountry(request);
  const referrer = request.headers.get("referer") || undefined;
  const userAgent = request.headers.get("user-agent") || undefined;

  await repository.recordClick({
    offerId: offer.id,
    country,
    referrer,
    userAgent,
  });

  return NextResponse.redirect(offer.url, 302);
}