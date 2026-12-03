// One-Line Office Joke Laugh-Off — main.ts (Node 22, stdlib only, deterministic).
// Writes the single-line office joke to <output>/entry.txt.
// Output dir: $MAKEFUN_OUTPUT_DIR when set, else /output (the grader mount).
// The output folder itself is never deleted; only entry.txt is written.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const JOKE =
  "My manager told me to circle back on the Q3 numbers, so I circled them in all 47 slides and now HR is investigating the crop circle on slide 12.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), JOKE, "utf8");
