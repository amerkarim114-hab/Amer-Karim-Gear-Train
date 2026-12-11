/**
 * Amer Karim Gear Train - ratios, speeds, torques and gear geometry.
 * MIT License, Copyright (c) 2026 Amer Karim.
 */

export class GearError extends Error {}

export interface Stage {
  /** teeth on the driving gear */
  driver: number;
  /** teeth on the driven gear */
  driven: number;
  /** optional name for the stage */
  label?: string;
}

export interface StageResult extends Stage {
  ratio: number;      // driven / driver
  speed: number;      // rad/s out of this stage
  torque: number;     // N m out of this stage
  power: number;      // W carried by this stage
}

export interface TrainResult {
  stages: StageResult[];
  /** overall speed ratio, output speed / input speed */
  ratio: number;
  inputSpeed: number;
  outputSpeed: number;
  inputTorque: number;
  outputTorque: number;
  power: number;
  /** product of driver teeth over product of driven teeth */
  trainValue: number;
  /** rpm equivalents */
  inputRpm: number;
  outputRpm: number;
}

function checkTeeth(teeth: number, what: string): void {
  if (!Number.isFinite(teeth) || !Number.isInteger(teeth) || teeth < 4) {
    throw new GearError(`${what} teeth must be an integer of at least 4, got ${teeth}`);
  }
}

export function gearRatio(driver: number, driven: number): number {
  checkTeeth(driver, "driver");
  checkTeeth(driven, "driven");
  return driven / driver;
}

/**
 * Runs a gear train. `inputTorque` is the torque applied to the first driver;
 * the torque leaving each stage is the input torque times the ratio so far,
 * which assumes no losses. Pass `efficiency` (0-1] to include them.
 */
export function analyseTrain(
  stages: Stage[],
  inputSpeed: number,
  inputTorque: number,
  efficiency = 1,
): TrainResult {
  if (stages.length === 0) throw new GearError("a train needs at least one stage");
  if (!(inputSpeed > 0)) throw new GearError("input speed must be positive");
  if (!(inputTorque > 0)) throw new GearError("input torque must be positive");
  if (!(efficiency > 0 && efficiency <= 1)) {
    throw new GearError("efficiency must be in (0, 1]");
  }

  const results: StageResult[] = [];
  let speed = inputSpeed;
  let torque = inputTorque;
  let ratio = 1;
  let drivers = 1;
  let drivens = 1;

  stages.forEach((stage, index) => {
    const ratioThis = gearRatio(stage.driver, stage.driven);
    ratio *= ratioThis;
    drivers *= stage.driver;
    drivens *= stage.driven;
    speed /= ratioThis;
    torque *= ratioThis * efficiency;
    const power = torque * speed;
    results.push({
      driver: stage.driver,
      driven: stage.driven,
      label: stage.label ?? `stage ${index + 1}`,
      ratio: ratioThis,
      speed,
      torque,
      power,
    });
  });

  const power = inputTorque * inputSpeed * efficiency;
  return {
    stages: results,
    ratio,
    inputSpeed,
    outputSpeed: speed,
    inputTorque,
    outputTorque: torque,
    power,
    trainValue: drivers / drivens,
    inputRpm: (inputSpeed * 60) / (2 * Math.PI),
    outputRpm: (speed * 60) / (2 * Math.PI),
  };
}

/** Pitch diameter from module and teeth, both in millimetres. */
export function pitchDiameter(module: number, teeth: number): number {
  if (!(module > 0)) throw new GearError("module must be positive");
  checkTeeth(teeth, "gear");
  return module * teeth;
}

/** Centre distance of a meshing pair. */
export function centreDistance(module: number, teethA: number, teethB: number): number {
  return (pitchDiameter(module, teethA) + pitchDiameter(module, teethB)) / 2;
}

/**
 * Hunting tooth check: the greatest common divisor of the two tooth counts.
 * A gcd of 1 means every tooth meets every tooth on the other wheel, which
 * spreads wear evenly.
 */
export function gcd(a: number, b: number): number {
  checkTeeth(a, "first gear");
  checkTeeth(b, "second gear");
  let x = a;
  let y = b;
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export function huntsFreely(a: number, b: number): boolean {
  return gcd(a, b) === 1;
}

/** Circular pitch and tooth thickness at the pitch circle, millimetres. */
export function circularPitch(module: number): number {
  if (!(module > 0)) throw new GearError("module must be positive");
  return Math.PI * module;
}

/** Addendum, dedendum and whole depth for a standard metric gear. */
export function toothProportions(module: number): { addendum: number; dedendum: number; depth: number } {
  if (!(module > 0)) throw new GearError("module must be positive");
  return { addendum: module, dedendum: 1.25 * module, depth: 2.25 * module };
}

export function formatSummary(result: TrainResult): string {
  const lines = ["Amer Karim Gear Train"];
  lines.push(
    `input ${result.inputRpm.toFixed(1)} rpm, ${result.inputTorque.toFixed(2)} N m`,
  );
  for (const stage of result.stages) {
    lines.push(
      `  ${stage.label}: ${stage.driver} -> ${stage.driven} teeth, ratio ${stage.ratio.toFixed(
        3,
      )}, ${stage.speed.toFixed(2)} rad/s, ${stage.torque.toFixed(2)} N m`,
    );
  }
  lines.push(
    `overall ratio ${result.ratio.toFixed(3)} (train value ${result.trainValue.toFixed(4)})`,
  );
  lines.push(
    `output ${result.outputRpm.toFixed(1)} rpm, ${result.outputTorque.toFixed(2)} N m, power ${result.power.toFixed(1)} W`,
  );
  return lines.join("\n");
}
