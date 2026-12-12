"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PRIMARY_BUTTON } from "@/components/button";
import { Notice } from "@/components/notice";

export default function ErrorPage({ retry }: { retry: () => void }) {
  const search = useSearchParams().toString();
  const [failedSearch] = useState(search);

  // Next clears an error boundary on pathname changes only, so Back/Forward between ?page= needs this.
  useEffect(() => {
    if (search !== failedSearch) retry();
  }, [search, failedSearch, retry]);

  return (
    <Notice
      role="alert"
      title="Could not load characters"
      text="The Rick and Morty API is busy or not responding. Try again in a minute."
    >
      <button
        type="button"
        onClick={() => retry()}
        className={`cursor-pointer ${PRIMARY_BUTTON}`}
      >
        Try again
      </button>
    </Notice>
  );
}
