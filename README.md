<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim Gear Train

Compound gear train analysis in TypeScript: overall ratio, speed and torque through every stage,
train value, power, and the pitch geometry of each mesh (pitch diameter, centre distance, circular
pitch, tooth proportions) plus the hunting tooth check.

Built by **Amer Karim** for the engineering side of the Thanawiya work.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Gear-Train/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Gear-Train

## Build and run

```bash
npm install
npm run build      # tsc, strict mode, to dist/
npm test           # build, then node --test
npm run demo       # regenerate demo_data.json
node dist/src/cli.js --stages "20:40,15:45" --speed 1450 --torque 18
```

```
Amer Karim Gear Train
input 1450.0 rpm, 18.00 N m
  first stage: 20 -> 40 teeth, ratio 2.000, 75.92 rad/s, 36.00 N m
  second stage: 15 -> 45 teeth, ratio 3.000, 25.31 rad/s, 108.00 N m
overall ratio 6.000 (train value 0.1667)
output 241.7 rpm, 108.00 N m, power 2733.2 W
```

| Flag | Meaning |
|---|---|
| `--stages` | `driver:driven` pairs in order, comma separated |
| `--speed` | input speed, rpm |
| `--torque` | input torque, N·m |
| `--eff` | whole-train efficiency, `0 < eff <= 1` (default 1) |
| `--json` | machine readable output, including every stage |

## What it computes

- **Stage ratio** `driven / driver`, and the overall ratio as the product of the stages.
- **Train value** `product(driver teeth) / product(driven teeth)`, the reciprocal of the ratio.
- **Speed** divides by each stage ratio; **torque** multiplies by it, times the efficiency.
- **Power** `T ω` is conserved across an ideal train and drops by the efficiency otherwise; the
  tests assert both.
- **Geometry**: pitch diameter `m z`, centre distance `m (z1 + z2)/2`, circular pitch `π m`,
  addendum `m`, dedendum `1.25 m`, whole depth `2.25 m`.
- **Hunting tooth**: `gcd(z1, z2) = 1` means every tooth on one wheel meets every tooth on the
  other, so wear is spread over the whole face instead of repeating.

## Tests

`npm test` runs 9 test groups: single stage ratio and speed, a compound train multiplying the
stage ratios, a speed-increasing train, power conservation and the efficiency case, rpm conversion,
pitch geometry, the hunting tooth check, a four stage gearbox, and every validation error (fewer
than four teeth, non-integer teeth, empty train, zero speed or torque, efficiency outside `(0, 1]`,
non-positive module).

CI type-checks and builds, runs the suite on Node 18, 20 and 22, checks the CLI JSON against the
hand-computed ratio, speed and torque, checks bad input is rejected, and regenerates the demo data.

## The live page

`index.html` reads `demo_data.json`, written by `tools/gen-demo.ts` from four real analyses: a
single reduction, a two stage compound box, a speed increaser and a four stage hunting tooth
gearbox. Each stage draws the two gears at a size proportional to their pitch diameters.

## Limits

- Ideal gears: no backlash, no profile shift, no undercut check, no bending or contact stress
  (AGMA/ISO rating is a separate calculation).
- Losses are a single train efficiency, not a per-mesh loss model.
- Parallel shaft spur gears only: no helical, bevel, worm or planetary trains.

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).
