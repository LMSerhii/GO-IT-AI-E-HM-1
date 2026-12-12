"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PRIMARY_BUTTON } from "@/components/button";

export default function ErrorPage({ retry }: { retry: () => void }) {
  const search = useSearchParams().toString();
  const [failedSearch] = useState(search);

  // Next clears an error boundary on pathname changes only, so Back/Forward between ?page= needs this.
  useEffect(() => {
    if (search !== failedSearch) retry();
  }, [search, failedSearch, retry]);

  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-grid rounded-card border border-border bg-surface p-card"
    >
      <h2 className="font-heading text-lg font-bold">Could not load characters</h2>
      <p className="text-muted">The Rick and Morty API is busy or not responding. Try again in a minute.</p>
      <button
        type="button"
        onClick={() => retry()}
        className={`cursor-pointer ${PRIMARY_BUTTON}`}
      >
        Try again
      </button>
    </div>
  );
}
