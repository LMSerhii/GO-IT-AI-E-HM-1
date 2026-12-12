"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const getTheme = () => document.documentElement.getAttribute("data-theme");
// The server does not know the theme.
const getServerTheme = () => null;

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  // In development React can reset the attributes of <html> and drop the one set by the script.
  useLayoutEffect(() => window.theme?.apply(), []);

  return (
    <button
      type="button"
      aria-label={theme ? `Switch to ${theme === "dark" ? "light" : "dark"} theme` : "Switch color theme"}
      onClick={() => window.theme?.toggle()}
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-card border border-border bg-surface hover:border-accent"
    >
      {/* Both icons are rendered and CSS picks one, so hydration changes nothing. */}
      <svg aria-hidden viewBox="0 0 24 24" className="hidden size-5 fill-none stroke-current stroke-2 dark:block">
        <circle cx="12" cy="12" r="4" />
        <path
          strokeLinecap="round"
          d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
        />
      </svg>
      <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2 dark:hidden">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
      </svg>
    </button>
  );
}
