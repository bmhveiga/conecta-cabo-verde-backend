import test from "node:test";
import assert from "node:assert/strict";
import { resolveDesignVisibility } from "../lib/design-visibility.ts";

test("design reference defaults to development and demo only", () => {
  assert.equal(resolveDesignVisibility(undefined, true, false), true);
  assert.equal(resolveDesignVisibility(undefined, false, true), true);
  assert.equal(resolveDesignVisibility(undefined, false, false), false);
});
test("explicit configuration overrides defaults and unknown values stay disabled", () => {
  assert.equal(resolveDesignVisibility("true", false, false), true);
  assert.equal(resolveDesignVisibility("false", true, true), false);
  assert.equal(resolveDesignVisibility("invalid", true, true), false);
  assert.equal(resolveDesignVisibility("", true, true), false);
});
