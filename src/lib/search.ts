/** Returns the trimmed `?name=` value, or "" when there is no search. */
export function parseName(value: string | string[] | undefined): string {
  return ((Array.isArray(value) ? value[0] : value) ?? "").trim();
}

export function catalogHref(name: string, page?: number): string {
  const params = new URLSearchParams();
  if (name) params.set("name", name);
  if (page !== undefined) params.set("page", String(page));
  return params.size ? `/?${params}` : "/";
}
