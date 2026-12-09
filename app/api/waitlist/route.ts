import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const waitlistSchema = z.object({
  email: z.string().email(),
  source: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, source } = waitlistSchema.parse(body);

    console.log("[waitlist] New signup:", { email, source, timestamp: new Date().toISOString() });

    return NextResponse.json({ success: true, message: "Thanks for joining! We'll be in touch." });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }
    console.error("[waitlist] Error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}