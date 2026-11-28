# THE WORLD — Friday, 27 November 2026

[![make.fun · news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/fahroz1/news-image-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/fahroz1/news-image-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)

A classic broadsheet front page summing up the world's news of
Friday, 27 November 2026, drawn entirely by code: `main.ts` renders
`entry.png` (1024×1024) with its own 5×7 bitmap typeface and its own
PNG encoder — no network, no CDN, no image assets, standard library
only. The output is byte-identical on every run.

## The day's news

1. **Hackers Breach U.S. Air Force Flagship Cloud One Computing
   Platform** — intruders breached the Air Force's flagship cloud;
   migrations halted, U.S. Cyber Command called in. (Reuters)
2. **China Stocks Surge Most in Two Years as Beijing Vows Stronger
   Market Support** — Shanghai +3.7%, CSI300 +4.2%, STAR 50 +15%,
   semiconductors +19%. (Reuters)
3. **Deadlocked Final Result in New Zealand's Election Leaves a
   Centrist Newcomer as the Decider** — Luxon's coalition 65 of 130
   seats, one short; the Opportunity Party holds the balance. (AP)
4. **Zelensky Calls Trump's 'My Friend' Remark About Putin Strange,
   Likens It to Calling Hitler a Friend** (Reuters/BBC)
5. **Kenyan Starvation Cult Leader Guilty of Manslaughter for 123
   Deaths** — Paul Mackenzie, Shakahola forest. (AP/Reuters)
6. **Death Toll in Pakistan Building Collapse Rises to 8, With About
   10 Missing** — Karachi; Muhammad Adil, 28, pulled out alive after
   54 hours. (AP)
7. **Musetti Pulls Off Double Duty as Italy Claws Into Fourth
   Straight Davis Cup Final** — 2-1 over Czechia in Bologna.
   (ATP Tour)

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/entry.png` (1024×1024 PNG).

## License

MIT — see [LICENSE](LICENSE).
