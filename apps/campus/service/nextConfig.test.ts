import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

describe("nextConfig", () => {
  it("nextConfig.hidesTheDevBadge", () => {
    const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../next.config.mjs");
    const text = readFileSync(file, "utf8");
    assert.match(text, /devIndicators:\s*false/);
  });
});
