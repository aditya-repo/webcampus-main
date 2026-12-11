import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { WebVitalsReporter } from "@/components/monitoring/web-vitals-reporter";
import { siteMetadataV1 } from "@/data/v1/site-metadata";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: siteMetadataV1.title,
    template: `%s | ${siteMetadataV1.shortName}`,
  },
  description: siteMetadataV1.description,
  keywords: [...siteMetadataV1.keywords],
  applicationName: siteMetadataV1.shortName,
  openGraph: {
    title: siteMetadataV1.title,
    description: siteMetadataV1.description,
    type: "website",
    locale: "en_IN",
    siteName: siteMetadataV1.shortName,
  },
  twitter: {
    card: "summary_large_image",
    title: siteMetadataV1.title,
    description: siteMetadataV1.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <WebVitalsReporter />
        {children}
      </body>
    </html>
  );
}
