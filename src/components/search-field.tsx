"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState, useTransition } from "react";
import { catalogHref, parseName } from "@/lib/search";

const DEBOUNCE_MS = 300;

export function SearchField() {
  const router = useRouter();
  const urlName = parseName(useSearchParams().getAll("name"));
  const [value, setValue] = useState(urlName);
  const [requested, setRequested] = useState(urlName);
  const [isPending, startTransition] = useTransition();
  // One history entry per typing session: the first search pushes, later ones replace it.
  const pushed = useRef(false);
  const lastMethod = useRef<"push" | "replace">("push");
  const input = useRef<HTMLInputElement>(null);

  // The URL changed without us (Back, Forward, a link), so the field follows it.
  if (!isPending && urlName !== requested) {
    setRequested(urlName);
    setValue(urlName);
  }

  function search(text: string) {
    const name = text.trim();
    if (name === requested) return;

    // Overlapping navigations reach the history as one, so a push that is still pending stays a push.
    const method = pushed.current && !(isPending && lastMethod.current === "push") ? "replace" : "push";
    lastMethod.current = method;
    // A debounce that fires after the field lost focus must not leave the session open.
    pushed.current = document.activeElement === input.current;
    setRequested(name);
    startTransition(() => router[method](catalogHref(name), { scroll: false }));
  }

  const searchTyped = useEffectEvent(() => search(value));

  useEffect(() => {
    if (value.trim() === requested) return;
    const timer = setTimeout(() => searchTyped(), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value, requested]);

  // Back and Forward end the session, or the next search would overwrite the restored entry.
  useEffect(() => {
    const endSession = () => (pushed.current = false);
    window.addEventListener("popstate", endSession);
    return () => window.removeEventListener("popstate", endSession);
  }, []);

  return (
    <form
      role="search"
      action="/"
      className="relative w-full max-w-search"
      onSubmit={(event) => {
        event.preventDefault();
        search(value);
        pushed.current = false;
      }}
    >
      <label htmlFor="search" className="sr-only">
        Search characters by name
      </label>
      <input
        ref={input}
        id="search"
        type="search"
        name="name"
        enterKeyHint="search"
        autoComplete="off"
        placeholder="Search by name"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onBlur={() => (pushed.current = false)}
        className="h-11 w-full rounded-card border border-border bg-surface pr-11 pl-4 placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          className="absolute top-0 right-0 size-11 cursor-pointer rounded-card text-xl text-muted hover:text-text"
          onClick={() => {
            pushed.current = false;
            setValue("");
            search("");
            input.current?.focus();
          }}
        >
          ×
        </button>
      )}
    </form>
  );
}
