import timers from "node:timers/promises";

const MAX_DELAY_MS = 30_000;
const TIMEOUT_MS = 10_000;

/** GET with retries on 429 only. Takes no request options, so a POST or PATCH is never repeated. */
export async function fetchWithRetry(url: string, retries = 3): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    // A signal opts out of fetch memoization, so a retry never gets the memoized 429 back.
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (response.status !== 429) return response;
    await response.body?.cancel();

    const retryAfter = parseRetryAfter(response.headers.get("retry-after"));
    if (retryAfter > MAX_DELAY_MS) {
      throw new Error(`Rate limited (429): the server asks to wait ${Math.ceil(retryAfter / 1000)}s`);
    }
    if (attempt >= retries) {
      throw new Error(`Rate limited (429): gave up after ${retries} retries`);
    }

    const backoff = 1000 * 2 ** attempt + Math.random() * 500;
    await timers.setTimeout(Math.min(Math.max(backoff, retryAfter), MAX_DELAY_MS));
  }
}

/** Retry-After is either seconds or an HTTP date. Returns milliseconds, 0 when absent or invalid. */
function parseRetryAfter(value: string | null): number {
  if (value === null) return 0;
  if (/^\d+$/.test(value)) return Number(value) * 1000;

  const date = Date.parse(value);
  return Number.isNaN(date) ? 0 : Math.max(0, date - Date.now());
}
