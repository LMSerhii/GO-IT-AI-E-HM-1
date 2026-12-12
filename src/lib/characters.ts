import { cacheLife } from "next/cache";
import { cache } from "react";
import { fetchWithRetry } from "@/lib/fetch-with-retry";

const API_URL = "https://rickandmortyapi.com/api/character";

export type Character = {
  id: number;
  name: string;
  status: "Alive" | "Dead" | "unknown";
  species: string;
  image: string;
  location: { name: string };
};

type ApiResponse = {
  info?: { pages?: number };
  results?: Character[];
};

async function loadCharacters(page: number, name: string) {
  "use cache";
  cacheLife("days");

  const params = new URLSearchParams({ page: String(page) });
  if (name) params.set("name", name);

  const response = await fetchWithRetry(`${API_URL}?${params}`);
  if (response.status === 404) {
    if (page > 1) return null;
    // The API answers 404 when nothing matches. Without a search it means the API is broken.
    if (name) return { totalPages: 0, characters: [] };
  }
  if (!response.ok) throw new Error(`Rick and Morty API responded ${response.status}`);

  const { info, results } = (await response.json()) as ApiResponse;
  if (typeof info?.pages !== "number" || !Array.isArray(results)) {
    throw new Error("Rick and Morty API returned an unexpected response");
  }

  return {
    totalPages: info.pages,
    characters: results.map(({ id, name, status, species, image, location }) => ({
      id,
      name,
      status,
      species,
      image,
      location: { name: location.name },
    })),
  };
}

/** Returns null when the requested page does not exist. Throws when the API fails. */
export const getCharacters = cache(loadCharacters);
