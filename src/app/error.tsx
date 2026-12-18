"use client";

import { ThemedErrorScreen } from "@/components/errors/ThemedErrorScreen";

/** A page failed to render: the college-themed "something went wrong" page. */
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <ThemedErrorScreen retry={retry} digest={error.digest} />;
}
