"use client";

import Broken from "@/components/Broken";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <Broken error={error} retry={reset} />;
}
