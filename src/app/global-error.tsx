"use client";

import "./globals.css";

import { ThemedErrorScreen } from "@/components/errors/ThemedErrorScreen";

/** The root layout itself failed: same page, in its own document. */
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <ThemedErrorScreen retry={retry} digest={error.digest} />
      </body>
    </html>
  );
}
