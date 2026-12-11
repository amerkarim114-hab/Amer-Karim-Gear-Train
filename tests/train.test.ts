import assert from "node:assert/strict";
import test from "node:test";
import {
  analyseTrain,
  centreDistance,
  circularPitch,
  gcd,
  gearRatio,
  GearError,
  huntsFreely,
  pitchDiameter,
  toothProportions,
} from "../src/train.js";

test("single stage ratio and speed", () => {
  const result = analyseTrain([{ driver: 20, driven: 40 }], 10, 5);
  assert.equal(result.ratio, 2);
  assert.equal(result.outputSpeed, 5);
  assert.equal(result.outputTorque, 10);
  assert.equal(result.stages.length, 1);
  assert.equal(result.stages[0].power, 50);
});

test("compound train multiplies the stage ratios", () => {
  const result = analyseTrain(
    [
      { driver: 20, driven: 40, label: "first" },
      { driver: 15, driven: 45, label: "second" },
    ],
    30,
    4,
  );
  assert.equal(result.ratio, 6);
  assert.equal(result.trainValue, (20 * 15) / (40 * 45));
  assert.equal(result.outputSpeed, 5);
  assert.equal(result.outputTorque, 24);
  assert.equal(result.stages[1].label, "second");
});

test("a reducing train multiplies torque and divides speed", () => {
  const result = analyseTrain([{ driver: 60, driven: 20 }], 12, 10);
  assert.equal(result.ratio, 1 / 3);
  assert.ok(Math.abs(result.outputSpeed - 36) < 1e-12);
  assert.ok(Math.abs(result.outputTorque - 10 / 3) < 1e-12);
});

test("power is conserved without losses and reduced with them", () => {
  const ideal = analyseTrain([{ driver: 25, driven: 75 }], 20, 8);
  assert.ok(Math.abs(ideal.power - 160) < 1e-9);
  assert.ok(Math.abs(ideal.outputTorque * ideal.outputSpeed - ideal.power) < 1e-9);
  const lossy = analyseTrain([{ driver: 25, driven: 75 }], 20, 8, 0.9);
  assert.ok(Math.abs(lossy.power - 144) < 1e-9);
  assert.ok(lossy.outputTorque < ideal.outputTorque);
});

test("rpm conversions", () => {
  const result = analyseTrain([{ driver: 30, driven: 30 }], Math.PI, 1);
  assert.ok(Math.abs(result.inputRpm - 30) < 1e-12);
  assert.ok(Math.abs(result.outputRpm - 30) < 1e-12);
});

test("pitch diameter, centre distance and pitch", () => {
  assert.equal(pitchDiameter(3, 20), 60);
  assert.equal(centreDistance(3, 20, 40), 90);
  assert.ok(Math.abs(circularPitch(3) - 3 * Math.PI) < 1e-12);
  const props = toothProportions(2);
  assert.equal(props.addendum, 2);
  assert.equal(props.dedendum, 2.5);
  assert.equal(props.depth, 4.5);
});

test("hunting tooth check", () => {
  assert.equal(gcd(24, 36), 12);
  assert.equal(gcd(31, 53), 1);
  assert.equal(huntsFreely(31, 53), true);
  assert.equal(huntsFreely(24, 36), false);
});

test("validation rejects nonsense", () => {
  assert.throws(() => gearRatio(0, 40), GearError);
  assert.throws(() => gearRatio(20, 2), GearError);
  assert.throws(() => gearRatio(20.5, 40), GearError);
  assert.throws(() => analyseTrain([], 10, 1), GearError);
  assert.throws(() => analyseTrain([{ driver: 20, driven: 40 }], 0, 1), GearError);
  assert.throws(() => analyseTrain([{ driver: 20, driven: 40 }], 10, 0), GearError);
  assert.throws(() => analyseTrain([{ driver: 20, driven: 40 }], 10, 1, 0), GearError);
  assert.throws(() => analyseTrain([{ driver: 20, driven: 40 }], 10, 1, 1.5), GearError);
  assert.throws(() => pitchDiameter(0, 20), GearError);
  assert.throws(() => pitchDiameter(2, 3), GearError);
});

test("a four stage gearbox", () => {
  const result = analyseTrain(
    [
      { driver: 17, driven: 61 },
      { driver: 19, driven: 57 },
      { driver: 23, driven: 49 },
      { driver: 29, driven: 43 },
    ],
    (1450 * 2 * Math.PI) / 60,
    30,
    0.97,
  );
  assert.ok(result.ratio > 10);
  assert.ok(result.outputSpeed < result.inputSpeed);
  assert.ok(result.outputTorque > result.inputTorque);
  assert.equal(result.stages.length, 4);
  for (const stage of result.stages) {
    assert.ok(stage.speed > 0);
    assert.ok(Number.isFinite(stage.torque));
  }
});
