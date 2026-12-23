import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { ANY_TYPE_TAG, CONTENT_TAG, typeTag } from "@/sanity/lib/fetch";

/**
 * Publish webhook (Sanity → manage → API → Webhooks, POST to /api/revalidate,
 * secret = SANITY_REVALIDATE_SECRET). Sanity Live already refreshes the exact
 * pages while someone has the site open; this backstop marks the content
 * as stale on every publish, so the next visitor gets fresh pages even when
 * nobody was online. Only pages that show this type of document are
 * refreshed: a new answer in the questions leaves Home alone.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ message: "SANITY_REVALIDATE_SECRET is not set" }, { status: 500 });

  const { isValidSignature, body } = await parseBody<{ _type?: string }>(req, secret, true);
  if (!isValidSignature) return NextResponse.json({ message: "Invalid signature" }, { status: 401 });

  const type = body?._type;
  if (type) {
    revalidateTag(typeTag(type), "max");
    revalidateTag(ANY_TYPE_TAG, "max");
  } else {
    revalidateTag(CONTENT_TAG, "max");
  }
  return NextResponse.json({ revalidated: true, type: type ?? null });
}
