/**
 * Whether next/image can resize an image URL. Mirrors images.remotePatterns
 * in next.config.ts: keep the two lists in step. A URL from any other host
 * (a logo URL typed into Branding, say) is shown as it is, unresized, rather
 * than as a broken image.
 */

const FIXED_HOSTS = ["images.unsplash.com", "cdn.weddinplanner.com"];
const HOST_SUFFIXES = [".digitaloceanspaces.com"];

function mediaCdnHostname() {
  const value = process.env.NEXT_PUBLIC_MEDIA_CDN_URL?.trim() || process.env.MEDIA_CDN_URL?.trim();
  if (!value) return null;
  try {
    return new URL(value).hostname;
  } catch {
    return null;
  }
}

export function canOptimizeImage(src: string) {
  if (src.startsWith("/") && !src.startsWith("//")) return !src.toLowerCase().endsWith(".svg");
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  // SVGs are vector images: next/image never resizes them.
  if (url.pathname.toLowerCase().endsWith(".svg")) return false;
  const host = url.hostname.toLowerCase();
  return (
    FIXED_HOSTS.includes(host) ||
    HOST_SUFFIXES.some((suffix) => host.endsWith(suffix)) ||
    host === mediaCdnHostname()
  );
}
