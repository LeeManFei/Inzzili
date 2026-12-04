import type { NextRequest } from "next/server";
import { db } from "@/lib/db";

// Serves product photos stored in the database. Each upload gets a new id,
// so responses can be cached forever by browsers and Netlify's CDN.
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const thumb = request.nextUrl.searchParams.get("size") === "thumb";

  const image = thumb
    ? await db.image.findUnique({ where: { id }, select: { mimeType: true, thumb: true } }).then((r) => r && { mimeType: r.mimeType, bytes: r.thumb })
    : await db.image.findUnique({ where: { id }, select: { mimeType: true, data: true } }).then((r) => r && { mimeType: r.mimeType, bytes: r.data });

  if (!image) return new Response("Not found", { status: 404 });

  return new Response(Buffer.from(image.bytes), {
    headers: {
      "Content-Type": image.mimeType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "CDN-Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
