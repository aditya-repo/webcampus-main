import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { WebVitalsReporter } from "@/components/monitoring/web-vitals-reporter";
import "./globals.css";

// Not preloaded: college pages draw text in the college's own fonts (loaded
// from Google Fonts in CollegeChrome) and use Geist only as a fallback, so a
// preload would download ~50 KB of fonts on every public page for nothing.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

// Names no college: this app serves many, picked by hostname. College pages
// set their own title, description and social tags from the published site,
// so these defaults only show on pages that don't (the 404 for an unknown
// hostname, the staff admin), where the sample college's name must not appear.
export const metadata: Metadata = {
  title: {
    default: "College website",
    template: "%s",
  },
  // Kept in public/ rather than app/: an app/favicon.ico would override the
  // favicon each college sets under Media uploads (see public-page-seo.ts).
  icons: { icon: "/favicon.ico" },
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
