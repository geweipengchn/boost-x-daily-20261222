// Boost entry, round of 2026-12-22. Node 22, standard library only.
// POSTS.json lists up to four public X posts from one account; each one
// quotes or replies to a different make.fun pool post, carries the round
// play code, and its answered post was liked before submission.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const botDir = process.env.MAKEFUN_BOT_DIR ?? here;

interface PostsFile { posts: string[] }
const parsed = JSON.parse(readFileSync(join(botDir, 'POSTS.json'), 'utf8')) as PostsFile;
if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  console.error('POSTS.json must list between 1 and 4 posts');
  process.exit(1);
}
const pattern = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const seen = new Set<string>();
let account = '';
for (const [index, url] of parsed.posts.entries()) {
  const match = pattern.exec(url.trim());
  if (!match) { console.error(`post ${index + 1} is not an X status address: ${url}`); process.exit(1); }
  const handle = match[3]; const id = match[4];
  if (handle.toLowerCase() === 'makefunai') { console.error(`post ${index + 1} names make.fun's own post`); process.exit(1); }
  if (account && handle.toLowerCase() !== account) { console.error(`post ${index + 1} is from a different account`); process.exit(1); }
  account = handle.toLowerCase();
  if (seen.has(id)) { console.error(`post ${index + 1} repeats status ${id}`); process.exit(1); }
  seen.add(id);
  console.log(`Boost post ${index + 1}: @${handle} status ${id}`);
}
mkdirSync(out, { recursive: true });
copyFileSync(join(botDir, 'POSTS.json'), join(out, 'POSTS.json'));
console.log(`Boost entry ready for @${account}: ${parsed.posts.length} post(s) copied to ${out}`);
