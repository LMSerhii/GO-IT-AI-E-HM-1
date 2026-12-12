import Link from "next/link";

const BUTTON = "rounded-card border border-border px-4 py-2 font-medium";

export function Pagination({ page, totalPages }: { page: number; totalPages: number }) {
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-grid">
      <PageLink label="Previous" page={page - 1} disabled={page <= 1} />
      <span className="text-muted">
        Page {page} of {totalPages}
      </span>
      <PageLink label="Next" page={page + 1} disabled={page >= totalPages} />
    </nav>
  );
}

function PageLink({ label, page, disabled }: { label: string; page: number; disabled: boolean }) {
  if (disabled) {
    return (
      <span role="link" aria-disabled="true" className={`${BUTTON} cursor-not-allowed opacity-40`}>
        {label}
      </span>
    );
  }

  return (
    <Link href={`/?page=${page}`} className={`${BUTTON} bg-surface hover:border-accent`}>
      {label}
    </Link>
  );
}
