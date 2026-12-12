import Link from "next/link";
import { Suspense } from "react";
import { CharacterGrid, CharacterGridSkeleton } from "@/components/character-grid";
import { Pagination } from "@/components/pagination";
import { getCharacters } from "@/lib/characters";
import { parsePage } from "@/lib/parse-page";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default function Home({ searchParams }: Props) {
  return (
    <Suspense fallback={<CharacterGridSkeleton />}>
      <Catalog searchParams={searchParams} />
    </Suspense>
  );
}

async function Catalog({ searchParams }: Props) {
  const page = parsePage((await searchParams).page);
  if (page === null) return <PageNotFound />;

  // The key brings the skeleton back on page change instead of keeping the old cards.
  return (
    <Suspense key={page} fallback={<CharacterGridSkeleton />}>
      <Characters page={page} />
    </Suspense>
  );
}

async function Characters({ page }: { page: number }) {
  const data = await getCharacters(page);
  if (data === null) return <PageNotFound />;

  return (
    <>
      <CharacterGrid characters={data.characters} />
      <Pagination page={page} totalPages={data.totalPages} />
    </>
  );
}

function PageNotFound() {
  return (
    <div className="flex flex-col items-start gap-grid rounded-card border border-border bg-surface p-card">
      <h2 className="font-heading text-lg font-bold">Page not found</h2>
      <p className="text-muted">This page of the catalog does not exist.</p>
      <Link href="/" className="rounded-card bg-accent px-4 py-2 font-medium text-on-accent">
        Go to the first page
      </Link>
    </div>
  );
}
