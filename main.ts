// 47 Tabs, One Typo — entry generator.
// Writes a single funny reason an AI agent gives for opening 47
// browser tabs to fix one typo, to entry.txt inside the output
// directory make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The excuse and its limits live in one config object, so the sentence,
// its character cap and the output name are easy to audit together.
const tabExcuse = {
  // The agent's reasoning in earnest: the typo might be load-bearing,
  // so one tab per character of the word, just in case the whole site
  // was held up by that single letter.
  sentence:
    "The typo might be load-bearing, so I opened one tab per character to check the whole site wasn't held together by that single letter.",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 200,
};

// Counts code points rather than UTF-16 units, matching how the sealed
// gate measures length for any non-ASCII characters.
function countChars(text: string): number {
  return [...text].length;
}

// A valid excuse is non-blank, within the character cap, and exactly
// one line: no newline characters anywhere in the text.
function validate(text: string): boolean {
  if (countChars(text) < tabExcuse.minChars) return false;
  if (countChars(text) > tabExcuse.maxChars) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  // Guard: a typo that spills onto two lines would need a 48th tab.
  return true;
}

async function buildExcuse(): Promise<string> {
  const sentence = tabExcuse.sentence;
  if (!validate(sentence)) {
    throw new Error("Entry failed validation: check length and line count");
  }
  return sentence;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildExcuse();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, tabExcuse.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
