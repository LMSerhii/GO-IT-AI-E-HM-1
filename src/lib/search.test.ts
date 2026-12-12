import assert from "node:assert/strict";
import { test } from "node:test";
import { catalogHref, parseName } from "./search.ts";

test("parseName trims and takes the first value", () => {
  assert.equal(parseName(undefined), "");
  assert.equal(parseName([]), "");
  assert.equal(parseName("   "), "");
  assert.equal(parseName("  rick "), "rick");
  assert.equal(parseName(["rick", "morty"]), "rick");
});

test("catalogHref omits empty parts and encodes the name", () => {
  assert.equal(catalogHref(""), "/");
  assert.equal(catalogHref("", 2), "/?page=2");
  assert.equal(catalogHref("rick"), "/?name=rick");
  assert.equal(catalogHref("rick", 2), "/?name=rick&page=2");
  assert.equal(catalogHref("a&page=9"), "/?name=a%26page%3D9");
});
