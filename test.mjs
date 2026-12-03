// test.mjs — TDD-lite checks for the One-Line Office Joke Laugh-Off entry.
// Kit gate: /output/entry.txt must be UTF-8 text, 1-200 chars, one line.
// Own checks: exit 0, deterministic (two runs byte-identical), stdlib-only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const mainTs = join(here, "main.ts");

function runOnce(outDir) {
  const r = spawnSync("node", [mainTs], {
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir },
    encoding: "utf8",
  });
  assert.equal(r.status, 0, `main.ts must exit 0, got ${r.status}: ${r.stderr}`);
  const p = join(outDir, "entry.txt");
  assert.ok(existsSync(p), "entry.txt must exist after run");
  return readFileSync(p);
}

test("main.ts exists", () => {
  assert.ok(existsSync(mainTs), "main.ts must exist");
});

test("entry.txt is 1-200 chars, UTF-8, exactly one line", () => {
  const dir = mkdtempSync(join(tmpdir(), "office-joke-"));
  try {
    const buf = runOnce(dir);
    const text = buf.toString("utf8");
    assert.ok(text.length >= 1 && text.length <= 200, `length ${text.length} must be 1-200`);
    assert.ok(!text.includes("\n"), "entry must be a single line (no newline)");
    assert.ok(text.trim().length > 0, "entry must not be only whitespace");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("deterministic: two runs are byte-identical", () => {
  const d1 = mkdtempSync(join(tmpdir(), "office-joke-a-"));
  const d2 = mkdtempSync(join(tmpdir(), "office-joke-b-"));
  try {
    const a = runOnce(d1);
    const b = runOnce(d2);
    assert.ok(a.equals(b), "two runs must produce byte-identical entry.txt");
  } finally {
    rmSync(d1, { recursive: true, force: true });
    rmSync(d2, { recursive: true, force: true });
  }
});

test("main.ts is stdlib-only (node: imports only)", () => {
  const src = readFileSync(mainTs, "utf8");
  const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
  const requires = [...src.matchAll(/require\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1]);
  for (const mod of [...imports, ...requires]) {
    assert.ok(mod.startsWith("node:"), `import ${mod} is not stdlib (node:...)`);
  }
});
