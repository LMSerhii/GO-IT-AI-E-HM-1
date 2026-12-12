import { RetryImage } from "@/components/retry-image";
import type { Character } from "@/lib/characters";

// Shared with the skeleton, so it keeps matching the card.
export const CARD = "overflow-hidden rounded-card border border-border bg-surface";
export const CARD_BODY = "flex flex-col gap-2 p-card";

const STATUS_COLOR: Record<Character["status"], string> = {
  Alive: "bg-alive",
  Dead: "bg-dead",
  unknown: "bg-unknown",
};

export function CharacterCard({ character, eager }: { character: Character; eager: boolean }) {
  const { name, status, species, image, location } = character;

  return (
    <article className={`h-full ${CARD}`}>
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
        <h2 className="font-heading font-bold">{name}</h2>
        <p className="flex items-center gap-2">
          <span aria-hidden className={`size-2 shrink-0 rounded-full ${STATUS_COLOR[status]}`} />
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
