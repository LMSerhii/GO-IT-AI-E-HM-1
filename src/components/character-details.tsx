"use client";

import { type RefObject, useId, useLayoutEffect, useRef, useState } from "react";
import { ICON_BUTTON } from "@/components/button";
import { RetryImage } from "@/components/retry-image";
import { StatusDot } from "@/components/status-dot";
import { getCharacterDetails } from "@/lib/character-details";
import type { Character } from "@/lib/characters";
import { lockScroll } from "@/lib/lock-scroll";

/** The card title. Its button stretches over the whole card (the card must be `relative`). */
export function CharacterDetails({ character }: { character: Character }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  // Activity keeps a left page alive, so the dialog must not come back open.
  useLayoutEffect(() => () => setOpen(false), []);

  return (
    <>
      <h2 className="font-heading font-bold">
        <button
          ref={opener}
          type="button"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
          className="cursor-pointer text-left after:absolute after:inset-0 focus-visible:outline-none"
        >
          {character.name}
        </button>
      </h2>
      {open && <DetailsDialog character={character} opener={opener} onClose={() => setOpen(false)} />}
    </>
  );
}

type DialogProps = {
  character: Character;
  opener: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
};

function DetailsDialog({ character, opener, onClose }: DialogProps) {
  const { name, status, image } = character;
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);
  const titleId = useId();

  useLayoutEffect(() => {
    const element = dialog.current;
    const button = opener.current;
    if (!element) return;
    const unlock = lockScroll();
    element.showModal();
    return () => {
      element.close();
      unlock();
      // Safari does not focus a clicked button, so the dialog cannot restore it by itself.
      button?.focus({ preventScroll: true });
    };
  }, [opener]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      // The close event is async: ignore a stale one if the dialog was reopened (Strict Mode).
      onClose={(event) => !event.currentTarget.open && onClose()}
      // Only a press that starts and ends on the backdrop closes, not a text selection drag.
      onPointerDown={(event) => (pressedBackdrop.current = event.target === event.currentTarget)}
      onPointerUp={(event) => (pressedBackdrop.current &&= event.target === event.currentTarget)}
      onClick={(event) => {
        if (pressedBackdrop.current && event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-dialog flex-col overflow-hidden rounded-card border border-border bg-surface text-text backdrop:bg-backdrop open:flex"
    >
      <div className="flex items-center justify-between gap-grid border-b border-border p-card">
        <h2 id={titleId} className="min-w-0 font-heading text-lg font-bold">
          {name}
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
          className={`shrink-0 ${ICON_BUTTON}`}
        >
          ×
        </button>
      </div>
      <div className="flex min-h-0 flex-col gap-grid overflow-y-auto overscroll-contain p-card">
        <RetryImage
          src={image}
          alt={name}
          width={300}
          height={300}
          sizes="300px"
          loading="eager"
          className="mx-auto aspect-square h-auto w-full max-w-[300px] shrink-0 rounded-card"
        />
        <p className="flex items-center gap-2">
          <StatusDot status={status} />
          {status}
        </p>
        <dl className="flex flex-col gap-2">
          {getCharacterDetails(character).map(({ label, value }) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </dialog>
  );
}
