import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePage } from "./parse-page.ts";

test("parsePage accepts positive integers only", () => {
  assert.equal(parsePage(undefined), 1);
  assert.equal(parsePage("2"), 2);
  assert.equal(parsePage("999"), 999);
  for (const value of ["", "abc", "0", "-1", "1.5", "01", " 2", "1e3", "9".repeat(30)]) {
    assert.equal(parsePage(value), null, value);
  }
  assert.equal(parsePage(["1", "2"]), null);
});
