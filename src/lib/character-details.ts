import type { Character } from "@/lib/characters";

/** Rows for the details dialog. Empty values are dropped; "unknown" is real API data. */
export function getCharacterDetails(character: Character): { label: string; value: string }[] {
  const { species, type, gender, origin, location, episodeCount } = character;
  const rows: [string, string | null | undefined][] = [
    ["Species", species],
    ["Type", type],
    ["Gender", gender],
    ["Origin", origin.name],
    ["Last known location", location.name],
    ["Episodes", episodeCount.toString()],
  ];
  return rows.flatMap(([label, value]) => (value ? [{ label, value }] : []));
}
