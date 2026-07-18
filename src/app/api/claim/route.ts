import { type NextRequest, NextResponse } from "next/server";
import { claimCode } from "@/lib/queries";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  let body: { slug?: string; email?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ status: "error" }, { status: 400 });
  }

  const slug = String(body.slug ?? "").trim();
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();

  if (!slug)
    return NextResponse.json({ status: "invalid_campaign" }, { status: 400 });
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ status: "bad_email" }, { status: 400 });
  }

  const result = await claimCode(slug, email);
  return NextResponse.json(result);
}
