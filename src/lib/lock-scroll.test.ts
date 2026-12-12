import assert from "node:assert/strict";
import { test } from "node:test";
import { lockScroll } from "./lock-scroll.ts";

test("restores the scroll position on close, but not after Back or Forward", () => {
  const scrolled: number[] = [];
  const style: Record<string, string> = {};
  const window = Object.assign(new EventTarget(), {
    scrollY: 1500,
    scrollTo: ({ top }: { top: number }) => scrolled.push(top),
  });
  Object.assign(globalThis, { window, document: { body: { style } } });

  const close = lockScroll();
  assert.equal(style.top, "-1500px");
  close();
  assert.deepEqual(scrolled, [1500]);

  const leave = lockScroll();
  window.dispatchEvent(new Event("popstate"));
  assert.equal(style.position, "", "unlocked before the browser restores the position");
  leave();
  assert.deepEqual(scrolled, [1500]);
});
