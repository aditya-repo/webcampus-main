import type { NextConfig } from "next";

function hostnameFromEnvUrl(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  try {
    return new URL(trimmed).hostname;
  } catch {
    return null;
  }
}

const mediaCdnHostname =
  hostnameFromEnvUrl(process.env.NEXT_PUBLIC_MEDIA_CDN_URL) ??
  hostnameFromEnvUrl(process.env.MEDIA_CDN_URL);

/**
 * How long Cloudflare keeps a copy of a public college page. Only Cloudflare
 * reads this header (browsers keep re-checking), and the control plane purges
 * Cloudflare's copy whenever a college changes, so edits still show at once.
 * Staff pages (/admin), the API and Next's own files never get it.
 */
const EDGE_CACHE_SECONDS = 1800; // 30 minutes

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/((?!admin|api|_next).*)",
        headers: [
          {
            key: "Cloudflare-CDN-Cache-Control",
            value: `public, max-age=${EDGE_CACHE_SECONDS}, stale-while-revalidate=60`,
          },
        ],
      },
    ];
  },
  experimental: {
    // Request bodies that pass through src/proxy.ts are cut off at 10 MB by
    // default. Message attachments go up to 24 MB.
    proxyClientMaxBodySize: "25mb",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.weddinplanner.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.digitaloceanspaces.com",
        pathname: "/**",
      },
      ...(mediaCdnHostname
        ? [
            {
              protocol: "https" as const,
              hostname: mediaCdnHostname,
              pathname: "/**",
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
