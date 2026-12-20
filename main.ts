// Boost X, 2026-12-19 edition, entered from @nabilavip.
//
// What is actually being entered is a short list: the four quote posts
// named in POSTS.json. Every one of them answers a different post from
// the @makefunai pool, and each pool post was liked from this same X
// account ahead of hand-in.
//
// This file is the lock on that list. It opens POSTS.json, checks the
// shape of the data and of every address in it, and then mirrors the
// file into the output directory exactly as it found it, byte for
// byte. Nothing here talks to the network, reads a clock, or rolls
// dice, so running it twice over the same repository prints the same
// lines and leaves the same bytes behind. That sameness is the point:
// the list that gets graded cannot quietly drift away from the list
// that sits in the repository.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const HANDLE = "nabilavip";
const EDITION = "20261219";
const FEWEST = 1;
const MOST = 4;

// One accepted shape and no other: an https address on x.com, the
// account handle, the word status, then the numeric id. Query strings,
// fragments, and look-alike hosts are turned away on purpose. The
// addresses handed in should be the plain ones X itself shows in the
// browser bar, not decorated variants of them.
const ADDRESS = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)$/;

interface PostAddress {
  address: string;
  handle: string;
  id: string;
}

function refuse(reason: string): never {
  throw new Error(`boost-x ${EDITION}: ${reason}`);
}

function readPostList(text: string): PostAddress[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    refuse("POSTS.json does not parse as JSON");
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    refuse("POSTS.json should hold one JSON object");
  }

  const posts = (parsed as Record<string, unknown>).posts;
  if (!Array.isArray(posts)) {
    refuse('POSTS.json needs a "posts" array');
  }
  if (posts.length < FEWEST || posts.length > MOST) {
    refuse(`expected ${FEWEST}-${MOST} posts, counted ${posts.length}`);
  }

  const checked: PostAddress[] = [];
  const idsAlreadySeen = new Set<string>();

  for (const item of posts) {
    if (typeof item !== "string") {
      refuse("each entry in POSTS.json must be a string address");
    }
    const parts = ADDRESS.exec(item);
    if (parts === null) {
      refuse(`not a plain X status address: ${item}`);
    }
    const handle = parts[1];
    const id = parts[2];
    if (handle.toLowerCase() !== HANDLE) {
      refuse(`address belongs to @${handle}, this entry is @${HANDLE}`);
    }
    if (idsAlreadySeen.has(id)) {
      refuse(`status id ${id} appears more than once`);
    }
    idsAlreadySeen.add(id);
    checked.push({ address: item, handle, id });
  }

  return checked;
}

function run(): void {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const source = join(botDir, "POSTS.json");

  const originalText = readFileSync(source, "utf8");
  const posts = readPostList(originalText);

  // Mirror first, report after. The copy keeps the original bytes,
  // trailing newline or the lack of one included, so the output can
  // be compared against the repository file with a plain diff.
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "POSTS.json"), originalText, "utf8");

  // The per-item loop already rejects a repeated id; this second
  // count is a cheap belt over those braces before anything is
  // reported as ready.
  const uniqueIds = new Set(posts.map((post) => post.id)).size;
  if (uniqueIds !== posts.length) {
    refuse("the listed status ids are not all different");
  }

  console.log(
    `boost-x ${EDITION}: ${posts.length} posts by @${HANDLE}, ${uniqueIds} distinct`,
  );
  for (const post of posts) {
    console.log(`  ${post.id} ${post.address}`);
  }
}

run();
