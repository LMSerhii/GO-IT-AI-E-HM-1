"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

type Props = Omit<ImageProps, "onError" | "unoptimized" | "fill" | "src" | "width" | "height"> & {
  src: string;
  width: number;
  height: number;
  retries?: number;
};

export function RetryImage({ retries = 3, alt, ...props }: Props) {
  const [attempt, setAttempt] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const failed = attempt > retries;

  useEffect(() => () => clearTimeout(timer.current), []);

  function handleError() {
    if (attempt >= retries) return setAttempt(attempt + 1);
    clearTimeout(timer.current);
    // 2s, 4s, 8s plus jitter, so rate-limited images do not all retry at once.
    const delay = 2000 * 2 ** attempt + Math.random() * 2000;
    timer.current = setTimeout(() => setAttempt(attempt + 1), delay);
  }

  if (failed) {
    return (
      // The 60x60 viewBox centers the 24x24 icon at 40% of the box.
      <svg
        role="img"
        aria-label={alt}
        width={props.width}
        height={props.height}
        viewBox="-18 -18 60 60"
        className={`bg-border fill-muted ${props.className ?? ""}`}
      >
        <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-5 0-9 2.700-9 6v2h18v-2c0-3.300-4-6-9-6Z" />
      </svg>
    );
  }

  // unoptimized: the optimizer fetches every avatar from one server IP and the API rate-limits it (429).
  return <Image key={attempt} {...props} alt={alt} unoptimized onError={handleError} />;
}
