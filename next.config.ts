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

const nextConfig: NextConfig = {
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
