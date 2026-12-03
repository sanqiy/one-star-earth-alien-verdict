// One-Star Earth: An Alien's Verdict
//
// Writes a two-sentence one-star review of planet Earth, filed by a
// disappointed alien tourist, to /output/entry.txt (or to
// $MAKEFUN_OUTPUT/entry.txt when that variable is set).
//
// The gate the sealed scorer enforces: the file must be UTF-8 text of
// 1 to 250 characters and not only whitespace. This program checks the
// entry against that gate — plus the brief's own rules (at most two
// sentences, a single line, no trailing newline) — before writing it,
// and refuses to write anything that would fail.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

// The entry itself: one specific grievance (the hotel's "complimentary
// breakfast" and the shuttle that serves it), told deadpan, closing on
// a verdict a real review site would publish.
const ENTRY =
  "The hotel's complimentary breakfast was a queue of hairless apes arguing over a toaster, and the shuttle to the beach screamed on rails for an hour. One star; the sunsets are lovely, but I won't be rebooking this planet.";

const MAX_CHARS = 250;
const MAX_SENTENCES = 2;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function resolveOutputPath(): string {
  const target = process.env.MAKEFUN_OUTPUT?.trim();
  if (!target) {
    return "/output/entry.txt";
  }
  // MAKEFUN_OUTPUT may name the file itself or the directory that holds it.
  return target.endsWith(".txt") ? resolve(target) : resolve(join(target, "entry.txt"));
}

function countSentences(text: string): number {
  // Split on sentence-ending punctuation followed by a space or the end.
  const parts = text.split(/(?<=[.!?])(?=\s|$)/).filter((part) => part.trim().length > 0);
  return parts.length;
}

function validate(text: string): void {
  const chars = [...text]; // count Unicode code points, not UTF-16 units
  if (chars.length < 1) {
    fail("entry is empty");
  }
  if (chars.length > MAX_CHARS) {
    fail(`entry is ${chars.length} characters, over the ${MAX_CHARS} limit`);
  }
  if (text.trim().length === 0) {
    fail("entry is only whitespace");
  }
  if (/[\r\n]/.test(text)) {
    fail("entry must be a single line with no line breaks");
  }
  if (countSentences(text) > MAX_SENTENCES) {
    fail(`entry has more than ${MAX_SENTENCES} sentences`);
  }
  if (!/^[\x20-\x7E]*$/.test(text)) {
    fail("entry must be plain ASCII text");
  }
}

function main(): void {
  validate(ENTRY);
  const outPath = resolveOutputPath();
  mkdirSync(dirname(outPath), { recursive: true });
  // No trailing newline: the file is exactly the entry text.
  writeFileSync(outPath, ENTRY, "utf8");
  // Read the file back and prove what landed on disk is the entry:
  // same bytes, still valid UTF-8, still inside the gate. A program
  // that cannot reproduce its own output exactly must not pass.
  const written = readFileSync(outPath, "utf8");
  if (written !== ENTRY) {
    fail("read-back mismatch: file on disk differs from the entry");
  }
  validate(written);
  console.log(`wrote ${[...ENTRY].length} characters to ${outPath}`);
}

main();
