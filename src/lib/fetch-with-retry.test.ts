import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import timers from "node:timers/promises";
import { fetchWithRetry } from "./fetch-with-retry.ts";

/** Answers fetch with the given responses in order and records the pauses instead of waiting. */
function mock(t: TestContext, ...responses: [status: number, retryAfter?: string][]) {
  const delays: number[] = [];
  const fetch = t.mock.method(globalThis, "fetch", async () => {
    const [status, retryAfter] = responses.shift() ?? assert.fail("unexpected fetch call");
    const headers = retryAfter === undefined ? undefined : { "retry-after": retryAfter };
    return new Response("{}", { status, headers });
  });
  t.mock.method(timers, "setTimeout", async (ms: number) => void delays.push(ms));
  t.mock.method(Math, "random", () => 0);
  return { fetch, delays };
}

test("retries a 429 with a fresh signal and returns the 200", async (t) => {
  const { fetch, delays } = mock(t, [429], [200]);
  assert.equal((await fetchWithRetry("https://api.test")).status, 200);
  assert.deepEqual(delays, [1000]);
  const [first, second] = fetch.mock.calls.map((call) => (call.arguments as [string, RequestInit])[1]);
  assert.ok(first?.signal && second?.signal);
  assert.notEqual(first.signal, second.signal);
});

test("does not retry other statuses", async (t) => {
  const { fetch } = mock(t, [500]);
  assert.equal((await fetchWithRetry("https://api.test")).status, 500);
  assert.equal(fetch.mock.callCount(), 1);
});

test("throws when the retries run out", async (t) => {
  const { fetch, delays } = mock(t, [429], [429], [429], [429]);
  await assert.rejects(fetchWithRetry("https://api.test"), /gave up after 3 retries/);
  assert.equal(fetch.mock.callCount(), 4);
  assert.deepEqual(delays, [1000, 2000, 4000]);
});

test("takes the retry count and caps the pause at 30s", async (t) => {
  const { delays } = mock(t, [429], [429], [429], [429], [429], [429], [429]);
  await assert.rejects(fetchWithRetry("https://api.test", 6), /gave up after 6 retries/);
  assert.deepEqual(delays, [1000, 2000, 4000, 8000, 16000, 30000]);
});

test("waits as long as Retry-After asks, in seconds or as a date", async (t) => {
  t.mock.timers.enable({ apis: ["Date"] });
  const { delays } = mock(t, [429, "5"], [429, new Date(12_000).toUTCString()], [200]);
  await fetchWithRetry("https://api.test");
  assert.deepEqual(delays, [5000, 12000]);
});

test("does not retry when Retry-After is over 30s", async (t) => {
  const { fetch, delays } = mock(t, [429, "31"]);
  await assert.rejects(fetchWithRetry("https://api.test"), /wait 31s/);
  assert.equal(fetch.mock.callCount(), 1);
  assert.deepEqual(delays, []);
});
