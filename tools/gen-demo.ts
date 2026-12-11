/**
 * Writes demo_data.json for the live page by running the real train analysis.
 */
import { writeFileSync } from "node:fs";
import { analyseTrain, centreDistance, huntsFreely, pitchDiameter, toothProportions } from "../src/train.js";

const rpm = (v: number) => (v * 2 * Math.PI) / 60;

const cases = [
  {
    name: "Single reduction",
    arabic: "تخفيض بمرحلة واحدة",
    note: "A 20 tooth pinion driving a 40 tooth wheel halves the speed and doubles the torque.",
    stages: [{ driver: 20, driven: 40, label: "pinion to wheel" }],
    speedRpm: 1500,
    torque: 12,
    efficiency: 1,
  },
  {
    name: "Two stage compound",
    arabic: "صندوق سرعة بمرحلتين",
    note: "20:40 then 15:45 gives a ratio of 6. Speeds divide, torques multiply, power is unchanged.",
    stages: [
      { driver: 20, driven: 40, label: "first stage" },
      { driver: 15, driven: 45, label: "second stage" },
    ],
    speedRpm: 1450,
    torque: 18,
    efficiency: 0.97,
  },
  {
    name: "Speed increase",
    arabic: "زيادة السرعة",
    note: "A 60 tooth wheel driving a 20 tooth pinion triples the speed and cuts the torque to a third.",
    stages: [{ driver: 60, driven: 20, label: "wheel to pinion" }],
    speedRpm: 300,
    torque: 45,
    efficiency: 0.98,
  },
  {
    name: "Four stage gearbox",
    arabic: "صندوق تروس بأربع مراحل",
    note: "Four pairs of hunting tooth gears. Every pair is coprime, so wear spreads over the whole wheel instead of repeating.",
    stages: [
      { driver: 17, driven: 61, label: "stage 1" },
      { driver: 19, driven: 57, label: "stage 2" },
      { driver: 23, driven: 49, label: "stage 3" },
      { driver: 29, driven: 43, label: "stage 4" },
    ],
    speedRpm: 1450,
    torque: 30,
    efficiency: 0.94,
  },
];

const out = cases.map((c) => {
  const result = analyseTrain(c.stages, rpm(c.speedRpm), c.torque, c.efficiency);
  const module = 3;
  const geometry = c.stages.map((s) => ({
    driver: s.driver,
    driven: s.driven,
    driverPitchDiameter: pitchDiameter(module, s.driver),
    drivenPitchDiameter: pitchDiameter(module, s.driven),
    centreDistance: centreDistance(module, s.driver, s.driven),
    hunts: huntsFreely(s.driver, s.driven),
  }));
  return { ...c, result, module, geometry, proportions: toothProportions(module) };
});

const payload = {
  project: "Amer Karim Gear Train",
  generated_by: "tools/gen-demo.ts",
  generated_at: new Date().toISOString(),
  source: "src/train.ts (TypeScript)",
  cases: out,
};

writeFileSync("demo_data.json", JSON.stringify(payload, null, 2) + "\n");
console.log(`wrote demo_data.json: ${out.length} cases`);
