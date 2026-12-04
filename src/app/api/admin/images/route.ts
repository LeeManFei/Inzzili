import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

const MAX_FULL = 4 * 1024 * 1024;
const MAX_THUMB = 1024 * 1024;
const ALLOWED = ["image/webp", "image/jpeg", "image/png"];

// Checks the first bytes of the file so only real images are stored.
function looksLikeImage(bytes: Uint8Array, type: string) {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.slice(start, end));
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes[0] === 0x89 && ascii(1, 4) === "PNG";
  if (type === "image/webp") return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
  return false;
}

/**
 * Receives a photo that the browser has already resized (see image-uploader.tsx):
 * "full" (up to 1600px) and "thumb" (up to 640px).
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const full = form?.get("full");
  const thumb = form?.get("thumb");
  const width = Number(form?.get("width"));
  const height = Number(form?.get("height"));

  if (!(full instanceof File) || !(thumb instanceof File) || !width || !height) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if (!ALLOWED.includes(full.type) || full.type !== thumb.type || full.size > MAX_FULL || thumb.size > MAX_THUMB) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const data = new Uint8Array(await full.arrayBuffer());
  const thumbData = new Uint8Array(await thumb.arrayBuffer());
  if (!looksLikeImage(data, full.type) || !looksLikeImage(thumbData, thumb.type)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const image = await db.image.create({
    data: {
      mimeType: full.type,
      data,
      thumb: thumbData,
      width: Math.round(width),
      height: Math.round(height),
      size: data.byteLength,
    },
    select: { id: true },
  });

  // Tidy up photos that were uploaded but never saved to a product (older than a day).
  await db.image.deleteMany({
    where: { productImages: { none: {} }, createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
  });

  return NextResponse.json({ id: image.id });
}
