import Link from "next/link";
import { Suspense } from "react";
import { PRIMARY_BUTTON } from "@/components/button";
import { CharacterGrid, CharacterGridSkeleton } from "@/components/character-grid";
import { Notice } from "@/components/notice";
import { Pagination } from "@/components/pagination";
import { getCharacters } from "@/lib/characters";
import { parsePage } from "@/lib/parse-page";
import { catalogHref, parseName } from "@/lib/search";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default function Home({ searchParams }: Props) {
  return (
    <Suspense fallback={<CharacterGridSkeleton />}>
      <Catalog searchParams={searchParams} />
    </Suspense>
  );
}

async function Catalog({ searchParams }: Props) {
  const params = await searchParams;
  const name = parseName(params.name);
  const page = parsePage(params.page);
  if (page === null) return <PageNotFound name={name} />;

  // The key brings the skeleton back on a new search or page instead of keeping the old cards.
  return (
    <Suspense key={catalogHref(name, page)} fallback={<CharacterGridSkeleton />}>
      <Characters page={page} name={name} />
    </Suspense>
  );
}

async function Characters({ page, name }: { page: number; name: string }) {
  // The API ignores case, so "Rick" and "rick" share one cache entry.
  const data = await getCharacters(page, name.toLowerCase());
  if (data === null) return <PageNotFound name={name} />;
  if (data.characters.length === 0) return <NothingFound name={name} />;

  return (
    <>
      <CharacterGrid characters={data.characters} />
      <Pagination page={page} totalPages={data.totalPages} name={name} />
    </>
  );
}

function PageNotFound({ name }: { name: string }) {
  return (
    <Notice title="Page not found" text="This page of the catalog does not exist.">
      <Link href={catalogHref(name)} className={PRIMARY_BUTTON}>
        Go to the first page
      </Link>
    </Notice>
  );
}

function NothingFound({ name }: { name: string }) {
  return (
    <Notice title={`No characters found for “${name}”`}>
      <Link href="/" className={PRIMARY_BUTTON}>
        Clear search
      </Link>
    </Notice>
  );
}
