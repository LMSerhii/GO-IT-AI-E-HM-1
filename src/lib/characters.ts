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

async function loadCharacters(page: number) {
  "use cache";
  cacheLife("days");

  const response = await fetchWithRetry(`${API_URL}?page=${page}`);
  // A 404 on the first page means the API itself is broken.
  if (response.status === 404 && page > 1) return null;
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
