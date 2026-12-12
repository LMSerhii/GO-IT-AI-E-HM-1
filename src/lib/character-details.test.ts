import assert from "node:assert/strict";
import { test } from "node:test";
import { getCharacterDetails } from "./character-details.ts";
import type { Character } from "./characters.ts";

const character: Character = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  type: "",
  gender: "Male",
  image: "",
  origin: { name: "unknown" },
  location: { name: "Citadel of Ricks" },
  episodeCount: 51,
};

test("skips empty, null and undefined values and keeps unknown", () => {
  const rows = getCharacterDetails(character).map(({ label, value }) => `${label}: ${value}`);
  assert.deepEqual(rows, [
    "Species: Human",
    "Gender: Male",
    "Origin: unknown",
    "Last known location: Citadel of Ricks",
    "Episodes: 51",
  ]);

  const missing = { ...character, species: null, gender: undefined } as unknown as Character;
  assert.deepEqual(
    getCharacterDetails(missing).map(({ label }) => label),
    ["Origin", "Last known location", "Episodes"],
  );
});

test("shows a filled type", () => {
  const rows = getCharacterDetails({ ...character, type: "Parasite" });
  assert.deepEqual(rows[1], { label: "Type", value: "Parasite" });
});
