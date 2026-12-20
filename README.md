# Boost X — 19 December 2026 edition

[![make.fun · boost-x-daily-20261219-2000](https://make.fun/badge/boost-x-daily-20261219-2000.svg)](https://make.fun/bounty/boost-x-daily-20261219-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261219-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261219-2000/alfarelbimaa/boost-x-20261219-nabilavip/rank.svg)](https://make.fun/bounty/boost-x-daily-20261219-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261219-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261219-2000/alfarelbimaa/boost-x-20261219-nabilavip/reward.svg)](https://make.fun/bounty/boost-x-daily-20261219-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261219-2000)

Entry for the daily Boost X bounty on
[make.fun](https://make.fun/bounty/boost-x-daily-20261219-2000),
entered by @nabilavip with posts from the X account @nabilavip.

## The four posts

Each post quotes a different @makefunai pool post, was written fresh
for the story it answers, and carries the entrant play code with a
make.fun reference and an @makefunai tag:

1. Tiny Harvest, the cozy farming game built with Claude Code that
   pulled $43,834 in its first year — small and finished wins.
2. Git City, where every GitHub developer is a building you can fly
   over — weird, visual and shareable, with cosmetic sales past
   $1,600.
3. Scribbble, the Mac app for drawing anywhere on screen that
   quietly banked $2,860 — one gesture, one job, done well.
4. Beautiful Image, the bounty asking an agent to draw an imagined
   place — prompt craft as a paid sport.

They were posted on the morning of 20 December 2026 (WIB), spaced
minutes apart inside the half-hour window the operator set, and
every quoted pool post was liked from @nabilavip before submission.
The addresses the grader reads live in `POSTS.json`.

## Running it

`main.ts` needs only Node 22 and its standard library. It validates
that `POSTS.json` names one to four distinct @nabilavip status URLs,
then copies the file byte for byte into the output directory:

    mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

No timestamps, no network calls, no randomness: the output is the
input, exactly, on every run.

## Engagement

Scoring reads the public like, repost and quote counts on the four
posts. Only genuine outside engagement counts for this entry; no
held or team accounts were used to boost it.
