import Link from "next/link";
import { catalogHref } from "@/lib/search";

const BUTTON = "rounded-card border border-border px-4 py-2 font-medium";

type Props = { page: number; totalPages: number; name: string };

export function Pagination({ page, totalPages, name }: Props) {
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-grid">
      <PageLink label="Previous" href={catalogHref(name, page - 1)} disabled={page <= 1} />
      <span className="text-muted">
        Page {page} of {totalPages}
      </span>
      <PageLink label="Next" href={catalogHref(name, page + 1)} disabled={page >= totalPages} />
    </nav>
  );
}

function PageLink({ label, href, disabled }: { label: string; href: string; disabled: boolean }) {
  if (disabled) {
    return (
      <span role="link" aria-disabled="true" className={`${BUTTON} cursor-not-allowed opacity-40`}>
        {label}
      </span>
    );
  }

  return (
    <Link href={href} className={`${BUTTON} bg-surface hover:border-accent`}>
      {label}
    </Link>
  );
}
