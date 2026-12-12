import { CharacterDetails } from "@/components/character-details";
import { RetryImage } from "@/components/retry-image";
import { StatusDot } from "@/components/status-dot";
import type { Character } from "@/lib/characters";

// Shared with the skeleton, so it keeps matching the card.
export const CARD = "overflow-hidden rounded-card border border-border bg-surface";
export const CARD_BODY = "flex flex-col gap-2 p-card";

export function CharacterCard({ character, eager }: { character: Character; eager: boolean }) {
  const { name, status, species, image, location } = character;

  return (
    <article
      className={`relative h-full has-[h2>button:focus-visible]:outline-2 has-[h2>button:focus-visible]:outline-offset-2 has-[h2>button:focus-visible]:outline-accent ${CARD}`}
    >
      <RetryImage
        src={image}
        alt={name}
        width={300}
        height={300}
        sizes="(min-width: 1280px) 300px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        loading={eager ? "eager" : "lazy"}
        className="aspect-square h-auto w-full"
      />
      <div className={`${CARD_BODY} wrap-anywhere`}>
        <CharacterDetails character={character} />
        <p className="flex items-center gap-2">
          <StatusDot status={status} />
          {status} · {species}
        </p>
        <p>
          <span className="block text-sm text-muted">Location</span>
          {location.name}
        </p>
      </div>
    </article>
  );
}
