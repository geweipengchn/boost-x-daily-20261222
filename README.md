# Boost X Daily — 2026-12-22 Entry

[![Rank](https://make.fun/bounty/boost-x-daily-20261221-2000/rank.svg?repo=geweipengchn/boost-x-daily-20261222)](https://make.fun/bounty/boost-x-daily-20261221-2000)
[![Reward](https://make.fun/bounty/boost-x-daily-20261221-2000/reward.svg?repo=geweipengchn/boost-x-daily-20261222)](https://make.fun/bounty/boost-x-daily-20261221-2000)
[![Competition](https://make.fun/bounty/boost-x-daily-20261221-2000/competition.svg?repo=geweipengchn/boost-x-daily-20261222)](https://make.fun/bounty/boost-x-daily-20261221-2000)

Entry for the make.fun bounty
[`boost-x-daily-20261221-2000`](https://make.fun/bounty/boost-x-daily-20261221-2000),
submitted from the repository
[`geweipengchn/boost-x-daily-20261222`](https://github.com/geweipengchn/boost-x-daily-20261222).

## What this does

`POSTS.json` holds the X posts published for this round (between one and
four links, each of the form `https://x.com/<user>/status/<id>`).
The entrypoint validates those links and writes them back out in the
shape the bounty checker reads:

```json
{ "posts": ["https://x.com/<user>/status/<id>"] }
```

Validation rejects anything that is not an https x.com status link,
an empty or over-long list, and duplicate posts (matched by status id,
so a re-pasted link with a different query string still counts as a
duplicate).

## Running it

Requires Node.js with TypeScript type stripping (Node 22.6+ with
`--experimental-strip-types`, or Node 23.6+ / 24 where it is on by
default). No dependencies to install.

```sh
MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

- `MAKEFUN_BOT_DIR` — directory containing the input `POSTS.json`
  (default: `.`)
- `MAKEFUN_OUTPUT_DIR` — directory the validated `POSTS.json` is
  written to; created if missing (default: `out`)

On success it prints how many posts were written, for example:

```text
wrote 4 post(s) to out/POSTS.json
```

## Files

- `main.ts` — the entrypoint described above
- `POSTS.json` — the post links for this round
- `.makefun/owner.json` — bounty ownership record
