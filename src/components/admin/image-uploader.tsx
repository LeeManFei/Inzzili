"use client";

import { ChevronLeft, ChevronRight, ImagePlus, LoaderCircle, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { imageUrl } from "@/lib/content";
import { cn } from "@/lib/utils";

const MAX_INPUT_BYTES = 15 * 1024 * 1024;

type Resized = { blob: Blob; width: number; height: number };

/** Shrinks a photo in the browser so uploads stay small and fast. */
async function resize(file: File, maxSide: number, quality: number): Promise<Resized> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  let blob = await encode("image/webp");
  // Some older browsers can't create WebP files; use JPEG there.
  if (!blob || blob.type !== "image/webp") blob = await encode("image/jpeg");
  if (!blob) throw new Error("encode");
  return { blob, width, height };
}

async function upload(file: File): Promise<string> {
  if (file.size > MAX_INPUT_BYTES) throw new Error("too large");
  const full = await resize(file, 1600, 0.82);
  const thumb = await resize(file, 640, 0.78);
  if (thumb.blob.type !== full.blob.type) throw new Error("type mismatch");

  const ext = full.blob.type === "image/webp" ? "webp" : "jpg";
  const body = new FormData();
  body.set("full", new File([full.blob], `photo.${ext}`, { type: full.blob.type }));
  body.set("thumb", new File([thumb.blob], `thumb.${ext}`, { type: thumb.blob.type }));
  body.set("width", String(full.width));
  body.set("height", String(full.height));

  const res = await fetch("/api/admin/images", { method: "POST", body });
  if (!res.ok) throw new Error(`upload ${res.status}`);
  const json = (await res.json()) as { id: string };
  return json.id;
}

export function ImageUploader({
  name,
  initial,
  onBusyChange,
}: {
  name: string;
  initial: string[];
  /** Called with true while photos are uploading, so the form can wait before saving. */
  onBusyChange?: (busy: boolean) => void;
}) {
  const t = useTranslations("admin.productForm");
  const [ids, setIds] = useState<string[]>(initial);
  const [uploading, setUploading] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files);
    let remaining = uploading + list.length;
    setUploading(remaining);
    onBusyChange?.(true);
    for (const file of list) {
      try {
        const id = await upload(file);
        setIds((current) => [...current, id]);
      } catch {
        toast.error(t("uploadFailed", { name: file.name }));
      } finally {
        remaining -= 1;
        setUploading((n) => n - 1);
        if (remaining === 0) onBusyChange?.(false);
      }
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  function move(index: number, delta: number) {
    setIds((current) => {
      const next = [...current];
      const target = index + delta;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(ids)} />
      {ids.length === 0 && uploading === 0 && <p className="mb-4 text-sm text-stone">{t("noPhotos")}</p>}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {ids.map((id, index) => (
          <li key={id} className="group relative overflow-hidden rounded-md border border-line bg-brass-wash">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl(id, "thumb")} alt="" className="aspect-[4/3] w-full object-cover" />
            {index === 0 && (
              <span className="absolute top-2 left-2 rounded bg-brass px-2 py-0.5 text-xs font-semibold text-black">{t("cover")}</span>
            )}
            <div className="flex items-center justify-between border-t border-line bg-white px-1 py-1">
              <div className="flex">
                <IconButton label={t("moveEarlier")} disabled={index === 0} onClick={() => move(index, -1)}>
                  <ChevronLeft />
                </IconButton>
                <IconButton label={t("moveLater")} disabled={index === ids.length - 1} onClick={() => move(index, 1)}>
                  <ChevronRight />
                </IconButton>
              </div>
              <IconButton label={t("removePhoto")} onClick={() => setIds((c) => c.filter((x) => x !== id))} className="hover:text-destructive">
                <X />
              </IconButton>
            </div>
          </li>
        ))}
        {uploading > 0 && (
          <li className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-md border border-dashed border-brass text-sm text-stone">
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
            <span aria-live="polite">{t("uploading", { count: uploading })}</span>
          </li>
        )}
        <li>
          <label
            className={cn(
              "flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-input text-sm text-stone transition-colors hover:border-brass hover:text-black",
              "focus-within:border-brass focus-within:outline-2 focus-within:outline-brass",
            )}
          >
            <ImagePlus className="size-6" aria-hidden="true" />
            {t("addPhotos")}
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              onChange={(e) => onFiles(e.target.files)}
            />
          </label>
        </li>
      </ul>
      <p className="mt-3 text-sm text-stone">{t("photosHint")}</p>
    </div>
  );
}

function IconButton({
  label,
  className,
  ...props
}: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded text-stone hover:bg-muted hover:text-black disabled:opacity-30 [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  );
}
