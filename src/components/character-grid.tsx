import { CARD, CARD_BODY, CharacterCard } from "@/components/character-card";
import type { Character } from "@/lib/characters";

const GRID = "grid grid-cols-1 gap-grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

export function CharacterGrid({ characters }: { characters: Character[] }) {
  return (
    <ul className={GRID}>
      {characters.map((character, index) => (
        <li key={character.id}>
          <CharacterCard character={character} eager={index < 4} />
        </li>
      ))}
    </ul>
  );
}

export function CharacterGridSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading characters</span>
      <div aria-hidden className={GRID}>
        {Array.from({ length: 20 }, (_, index) => (
          <div
            key={index}
            className={`animate-pulse motion-reduce:animate-none ${CARD}`}
          >
            <div className="aspect-square bg-border" />
            <div className={CARD_BODY}>
              <div className="h-6 w-3/4 rounded bg-border" />
              <div className="h-6 w-1/2 rounded bg-border" />
              <div className="h-11 w-2/3 rounded bg-border" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
