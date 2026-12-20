// Boost X 2026-12-19 entry, account @nabilavip.
//
// The entry is the set of quote posts listed in POSTS.json. Each one
// answers a different @makefunai pool post and the pool post itself
// was liked from the same account before hand-in. This program is the
// guard on that list: it reads POSTS.json, accepts only canonical X
// status addresses belonging to @nabilavip, refuses duplicates and
// counts outside 1-4, then copies the file unchanged into the output
// directory so the handed-in list can never drift from the repository.
//
// No clock, no network, no randomness: the same repository always
// produces the same bytes, which is exactly what a re-run should show.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ACCOUNT = "nabilavip";
const EDITION = "20261219";
const MIN_POSTS = 1;
const MAX_POSTS = 4;

// Canonical form only: https://x.com/<handle>/status/<digits>.
// Alternate hosts, query strings and fragments are refused here even
// though a reader might tolerate them; the list we hand in should be
// exactly the addresses X itself displays.
const STATUS_LINK = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)$/;

type PostRef = {
  url: string;
  handle: string;
  statusId: string;
};

function fail(message: string): never {
  throw new Error(`boost-x ${EDITION}: ${message}`);
}

function parsePostList(raw: string): PostRef[] {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    fail("POSTS.json is not valid JSON");
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    fail("POSTS.json must be a JSON object");
  }
  const posts = (data as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    fail('POSTS.json must carry a "posts" array');
  }
  if (posts.length < MIN_POSTS || posts.length > MAX_POSTS) {
    fail(
      `POSTS.json must list ${MIN_POSTS}-${MAX_POSTS} posts, found ${posts.length}`,
    );
  }

  const seenIds = new Set<string>();
  const refs: PostRef[] = [];
  for (const entry of posts) {
    if (typeof entry !== "string") {
      fail("every POSTS.json entry must be a string URL");
    }
    const match = STATUS_LINK.exec(entry);
    if (match === null) {
      fail(`not a canonical X status URL: ${entry}`);
    }
    const [, handle, statusId] = match;
    if (handle.toLowerCase() !== ACCOUNT) {
      fail(`post belongs to @${handle}, expected @${ACCOUNT}`);
    }
    if (seenIds.has(statusId)) {
      fail(`duplicate status id in POSTS.json: ${statusId}`);
    }
    seenIds.add(statusId);
    refs.push({ url: entry, handle, statusId });
  }
  return refs;
}

function main(): void {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const sourcePath = join(botDir, "POSTS.json");

  const raw = readFileSync(sourcePath, "utf8");
  const refs = parsePostList(raw);

  // Mirror the file byte for byte, trailing newline included or not:
  // the copy must never differ from what the repository hands in.
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "POSTS.json"), raw, "utf8");

  const distinct = new Set(refs.map((ref) => ref.statusId)).size;
  if (distinct !== refs.length) {
    fail("POSTS.json status ids are not all distinct");
  }
  console.log(
    `boost-x ${EDITION}: ${refs.length} posts by @${ACCOUNT}, ${distinct} distinct`,
  );
  for (const ref of refs) {
    console.log(`  ${ref.statusId} ${ref.url}`);
  }
}

main();
