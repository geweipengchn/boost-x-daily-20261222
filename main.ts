// Boost entrypoint: validate the collected X post links and copy them
// into the output directory in the shape the checker expects.
//
// Input : $MAKEFUN_BOT_DIR/POSTS.json      (default bot dir: ".")
// Output: $MAKEFUN_OUTPUT_DIR/POSTS.json   (default output dir: "out")
// Shape : { "posts": ["https://x.com/<user>/status/<id>", ...] }

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const MIN_POSTS = 1;
const MAX_POSTS = 4;

// A post link is an https URL on x.com whose path ends with
// /status/<numeric id>. A trailing slash or query string is tolerated
// so links copied straight from a browser still pass.
const POST_LINK_PATTERN =
  /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+\/?(?:\?.*)?$/;

function fail(message: string): never {
  console.error(`boost-entry: ${message}`);
  process.exit(1);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validatePosts(value: unknown): string[] {
  if (!isRecord(value)) {
    fail("POSTS.json must contain a JSON object");
  }

  const posts: unknown = value.posts;
  if (!Array.isArray(posts)) {
    fail('POSTS.json must have a "posts" array');
  }
  if (posts.length < MIN_POSTS || posts.length > MAX_POSTS) {
    fail(
      `expected between ${MIN_POSTS} and ${MAX_POSTS} posts, got ${posts.length}`,
    );
  }

  const cleaned: string[] = [];
  const seenStatusIds = new Set<string>();
  for (const [index, entry] of posts.entries()) {
    if (typeof entry !== "string") {
      fail(`posts[${index}] is not a string`);
    }
    const link = entry.trim();
    if (!POST_LINK_PATTERN.test(link)) {
      fail(`posts[${index}] is not an https://x.com/.../status/<id> link: ${link}`);
    }
    // Reject duplicates by status id, so the same post pasted twice
    // (even with a different query string) cannot pad the entry.
    const statusId = link.match(/\/status\/(\d+)/)?.[1] ?? link;
    if (seenStatusIds.has(statusId)) {
      fail(`posts[${index}] duplicates an earlier post (status ${statusId})`);
    }
    seenStatusIds.add(statusId);
    cleaned.push(link);
  }
  return cleaned;
}

async function main(): Promise<void> {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  const inputPath = join(botDir, "POSTS.json");
  const outputPath = join(outputDir, "POSTS.json");

  let raw: string;
  try {
    raw = await readFile(inputPath, "utf8");
  } catch {
    fail(`could not read ${inputPath}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    fail(`${inputPath} is not valid JSON`);
  }

  const posts = validatePosts(parsed);

  await mkdir(outputDir, { recursive: true });
  await writeFile(outputPath, `${JSON.stringify({ posts }, null, 2)}\n`, "utf8");

  console.log(`wrote ${posts.length} post(s) to ${outputPath}`);
}

await main();
