import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { initTheme } from "./theme.ts";

type Options = { stored?: string; systemDark?: boolean; blocked?: boolean };

// Runs the function from its source text, the way the inline script does.
function load({ stored, systemDark = false, blocked = false }: Options = {}) {
  const storage = new Map(stored === undefined ? [] : [["theme", stored]]);
  const attributes = () => {
    const map = new Map<string, string>();
    return {
      getAttribute: (key: string) => map.get(key) ?? null,
      setAttribute: (key: string, value: string) => void map.set(key, value),
    };
  };
  const root = attributes();
  let meta: ReturnType<typeof attributes> | null = null;
  let onChange = () => {};
  const system = { matches: systemDark, addEventListener: (_: string, listener: () => void) => (onChange = listener) };
  const window = { matchMedia: () => system } as unknown as Window;
  const check = () => {
    if (blocked) throw new Error("SecurityError");
  };

  runInNewContext(`(${initTheme})()`, {
    window,
    document: {
      documentElement: root,
      querySelector: () => meta,
      createElement: attributes,
      head: { appendChild: (node: ReturnType<typeof attributes>) => (meta = node) },
    },
    localStorage: {
      getItem: (key: string) => (check(), storage.get(key) ?? null),
      setItem: (key: string, value: string) => (check(), storage.set(key, value)),
    },
  });

  return {
    theme: () => root.getAttribute("data-theme"),
    barColor: () => meta?.getAttribute("content"),
    stored: () => storage.get("theme"),
    toggle: () => window.theme?.toggle(),
    setSystem(dark: boolean) {
      system.matches = dark;
      onChange();
    },
  };
}

test("a saved choice wins over the system theme", () => {
  assert.equal(load({ stored: "dark" }).theme(), "dark");
  assert.equal(load({ stored: "light", systemDark: true }).theme(), "light");
});

test("without a valid choice the theme follows the system, also while open", () => {
  const page = load({ stored: "blue", systemDark: true });
  assert.equal(page.theme(), "dark");
  page.setSystem(false);
  assert.equal(page.theme(), "light");
});

test("toggle saves the choice, and the system no longer overrides it", () => {
  const page = load();
  page.toggle();
  assert.equal(page.theme(), "dark");
  assert.equal(page.stored(), "dark");
  page.setSystem(true);
  page.setSystem(false);
  assert.equal(page.theme(), "dark");
});

test("blocked storage leaves the system theme and a working toggle", () => {
  const page = load({ blocked: true, systemDark: true });
  assert.equal(page.theme(), "dark");
  page.toggle();
  page.setSystem(true);
  assert.equal(page.theme(), "light");
});

test("theme-color matches --color-background of both themes", () => {
  const css = readFileSync(new URL("../styles/tokens.css", import.meta.url), "utf8");
  const [light, dark] = [...css.matchAll(/--color-background: (#\w+);/g)].map((match) => match[1]);
  assert.equal(load().barColor(), light);
  assert.equal(load({ systemDark: true }).barColor(), dark);
});
