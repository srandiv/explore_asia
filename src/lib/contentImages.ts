import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";

const localImages = import.meta.glob<{ default: ImageMetadata }>(
  "/src/assets/images/**/*.{avif,gif,jpeg,jpg,png,svg,webp}",
  { eager: true },
);

export function resolveContentImage(image: string) {
  if (/^(https?:)?\/\//.test(image)) {
    return image;
  }

  const normalizedImage = image.startsWith("/")
    ? image
    : image.startsWith("src/")
      ? `/${image}`
      : image;

  return localImages[normalizedImage]?.default.src ?? image;
}

const publicImages = import.meta.glob<{ default: ImageMetadata }>(
  ["/public/images/travel/*.webp", "/public/videos/sri-lanka-poster.webp"],
  { eager: true },
);

export async function socialPreview(image: string | ImageMetadata) {
  const source = typeof image === "string"
    ? publicImages[`/public${image}`]?.default ??
      Object.values(localImages).find((asset) => asset.default.src === image)?.default
    : image;

  if (!source) return { src: String(image) };

  // Astro won't enlarge smaller photos. Keep the crop and metadata in sync.
  const scale = Math.min(1, source.width / 1200, source.height / 630);
  const width = Math.round(1200 * scale);
  const height = Math.round(630 * scale);
  const { src } = await getImage({
    src: source,
    width,
    height,
    fit: "cover",
    format: "jpeg",
    quality: 78,
  });
  return { src, width, height };
}
