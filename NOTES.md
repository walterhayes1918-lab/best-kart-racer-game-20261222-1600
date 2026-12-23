# BOOST OR FIX — build notes

Bounty best-kart-racer-game-20261222-1600, free $100 / 50 places, closes
2026-12-24 00:00 CST. Direction approved by Oliver 2026-12-22: coastal
market anchor (concept image), high-detail isometric pixel scenes + soft
3D clay racers with exaggerated expressions.

Viewpoint: sunny joyful kart chaos where one nitro wallet has two doors —
drift-banked nitro either boosts past a rival (BOOST -40) or repairs the
tire an item shredded (FIX -25), never both; every lap bets speed against
finishing. Template borrowed: Mario-Kart-style item-box racing structure
(grid, item boxes on the racing line, rubber-band pack, lap/place HUD)
rendered as painted isometric dioramas (the approved concept's camera,
character scale, warm palette, low HUD density); mechanism twist is the
priced nitro choice, visible on the cover chips.
Scale: TRACK_COUNT=4 RACER_COUNT=8 ITEM_COUNT=12 LAP_COUNT=3, constants in
game/tracks-data.js, visible in the judge outline. paid_min: unknown (no
verifiable paid-zone water level obtained this build; not guessed) —
scale_variety_check FAIL 2 items (paid_min unknown, largest title number
12 < 50), depth capped at 3, four shots still 4 scenes/4 biomes/4 states/
4 systems. Builder score is not a prediction; checked/scored is not won.

Skills actually loaded and used:
| skill | used for |
|---|---|
| makefun-game-dev (+prompt-system, calibration-pipeline, game-rubric, character-design-pipeline) | gates A/B, full-bleed cover spec, presentation chain, all checkers |
| game-anything | nine steps / six checks below |
| arjun-isometric-style + arjun-character-artist (via concept anchor + sheet prompt) | iso diorama tracks, clay racers, exaggerated expressions |
| arjun-animation (timing only) | spin wobble, smoke/flame feedback timing |
| bob | not applicable: no hard-surface prop beyond painted scene art |

Assets: coast = approved concept converted to jpg; bamboo/snow/night
generated 1344x756 from the concept as style reference; 8 racers from one
magenta-background design sheet, chroma-keyed to game/racers/*.png with
contact shadows drawn in render. Prompt ledger:
goals/make-fun-bounty-hunting/hidden_files/kart-20261223/prompt-ledger.json
(ledger check PASS; coast original prompt honestly marked lost, not
reconstructed).

Balance (60 seeds, game/nitro-choice.js runBalanceHarness, also ?autotest
verified in Chrome title): boost-only avgTime 82.0s boosts 13.8 fixes 0;
fix-first 58.5s / 7.1 / 3.5; balanced 58.3s / 7.3 / 3.6; ablation
no-choice (FIX removed, nitro auto-boosts) 82.0s — delta +23.7s vs
balanced. Removing the choice rule is measurably worse; neither door alone
is dominant (fix-first and balanced within 0.2s).

Cover four numbers: HUD/panel area 3.53% (<=15), cover text 34 chars
(<=70: LAP 2/3, 3rd, NITRO 65, BOOST -40, FIX -25), focal check PASS
(focal_width 0.40, elements 5, text_chars 34, edge_density 0.082,
saliency_top8 0.184, value_range 0.63), 384px thumbnail self-check:
kart genre + pack + BOOST -40/FIX -25 chips readable at 384x216
(cover-384-final.jpg). Cover frame holds track, racing karts, star item
boxes, LAP 2/3 + 3rd, checkered finish gantry, smoking tire, priced
choice — all as world objects, no explanation panel. Choice-focus state
(tire <45 and nitro >=25) mutes/blurs the world except hero + finish in
real gameplay, which is what the cover captures.
Checkers: presentation PASS 0 warnings, preflight PASS, focal PASS,
effect PASS (max_step 0.0189/px), ui-belonging PASS (chip fill variance
31.6 measured), prompt-ledger PASS, scale FAIL 2 (paid_min unknown,
title max 12 < 50 — recorded, depth capped), notes_evidence_check run at
pack time. main.ts double run: dossier.json 1061992 bytes, byte-identical.
Visual iterations: v1 sheet-v1.jpg (sprites oversized/clustered, focus
wash, smoke invisible) -> v2 sheet-v2.jpg (sprite scale down, focus
softened, poses spread; focal value_range 0.54 FAIL) -> v3 sheet-final.jpg
(contrast/highlight rebalance, hero ring+pennant, darker tire smoke;
focal PASS). Evidence in hidden_files/kart-20261223/.

Rubric self-score (blind-capped, no external blind reviewer this build;
feedback capped 3 without 2-minute human play, depth capped 3 by scale):
mechanism 4 (cover chips price both doors, smoking tire in frame),
narrative 4 (4 tracks/4 states, no title/settlement shot), craft 4
(clay faces/clothing readable zoomed, painted tracks), integration 3
(sprite karts over painted karts can read as two layers), depth 3
(paid_min unknown cap), feedback 3 (smoke/flames/spin drawn; autotest
only), complete 4 (3-lap loop, settlement, 4 tracks, seeded).
Total 25/35, no veto. Submittable保底, not paid-zone claim.

## game-anything 九步
1. Clarify: bounty slug/close read from brief, viewpoint 1 sentence, BOOST -40 vs FIX -25 priced — 过
2. Style approval: Oliver-approved coast concept as anchor, 3 tracks + 8-racer sheet generated 1344x756 and viewed — 过
3. Template: item-box kart structure in iso diorama, tracks-data.js 4/8/12/3 constants — 过
4. First two minutes: help bar states drive/drift/boost/fix/item keys, shot states reachable via ?shot=1..4 — 过
5. Playable slice: 3 laps, 8 racers, items shred tires, settlement + R restart in boot.js — 过
6. Revise: 3 screenshot rounds sheet-v1/v2/final.jpg, worst-3 fixed each round — 过
7. Verify: six checks below + presentation/preflight/focal PASS, scale FAIL recorded — 过
8. Pack: 4 screenshots 1280x720 jpg 130-248KiB, cover first by name — 过
9. Publish: local git commit only this build (0 submissions, 0 pushes by design); submission is the parent agent's step — 不过

## game-anything 六项检查
1. Opens and plays: Chrome headless shot 1-4 rendered, ?autotest title returned harness JSON — 过
2. Newcomer knows: cover 384px reads kart pack + BOOST -40/FIX -25 + LAP 2/3 without notes — 过
3. Looks good: 4 painted iso tracks, 8 clay racers with distinct expressions, zoom viewed — 过
4. Fun and fair: balanced 58.3s vs fix-first 58.5s vs boost-only 82.0s, no dominant door — 过
5. Rules decide: ablation no-choice 82.0s vs balanced 58.3s, delta 23.7s over 60 seeds — 过
6. Replays reliably: ?seed=7 shot 1-4 deterministic, main.ts twice dossier 1061992 bytes identical — 过

## 最终校验
最终校验：重开 final 截图 1-4 逐张复看（封面主角光圈/冒烟轮胎/道具箱/终点
旗/LAP 2/3/双芯片同框，图2竹林漂移烟，图3雪山伤胎，图4夜市氮气火焰），
384px 缩略复看品类与代价可读，judge 联系表 contact-sheet.jpg 复看小格
三赛道可辨；main.ts 双跑 dossier 字节一致；presentation/preflight/focal
均 PASS，scale FAIL 如实记录。实播以 autotest + headless 摆拍代替真人
2 分钟，如实记录。
