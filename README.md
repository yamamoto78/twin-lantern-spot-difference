[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yamamoto78/twin-lantern-spot-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yamamoto78/twin-lantern-spot-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

# Twin Lanterns — Spot the Difference

A warm storybook spot-the-difference game with six hand-coded, procedurally illustrated scenes. Every scene appears twice — the **Original** and its **Twin** — hiding exactly **8 differences**: a missing owl, a recoloured awning, a vanished comet, a changed clock, one cake layer fewer, and more.

## Scenes

1. **Harbor at Dawn** — boats, gulls and a striped lighthouse
2. **Forest Cottage** — chimney smoke, apples and a garden owl
3. **Market Street** — awnings, balloons and fresh fruit
4. **Observatory Hill** — moonlight, a comet and a telescope
5. **Sunny Bakery** — cakes, jars and a sleepy cat
6. **Garden Pond** — koi, lilies and sunflowers

## How to play

- Pick a scene card and a difficulty (**Relaxed** — no clock, 5 hints; **Normal** — 4:00, 3 hints; **Expert** — 2:30, 1 hint).
- Click a difference in **either** picture. A red ring and green check appear on **both** panels, the big **REMAINING** counter drops, and you score points with a streak bonus for consecutive finds.
- A wrong click costs 10 seconds and counts as a mistake.
- Finish all 8 to earn 1–3 stars (based on time, mistakes and hints used). Best stars are saved on your device.

## Controls

- **Mouse / touch** — click a difference; hover to use the magnifier lens
- **H** — use a hint (a glowing ring pulses around an unfound difference)
- **Arrow keys + Enter** — move the crosshair and mark a spot by keyboard
- **Esc** — pause · **M** — back to scene select

## Run it

No build step, no libraries, no network — plain static files that play offline.

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` in a desktop browser. Sound is synthesized with WebAudio; all artwork is drawn in code on a canvas.

Screenshot staging (deterministic): append `?shot=start`, `?shot=play`, `?shot=scene` or `?shot=end` to the URL.
