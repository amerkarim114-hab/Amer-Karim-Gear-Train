#!/usr/bin/env node
/**
 * Amer Karim Gear Train command line.
 * usage: node dist/src/cli.js --stages "20:40,15:45" --speed 1500 --torque 12 [--json]
 */
import { analyseTrain, formatSummary, GearError, type Stage } from "./train.js";

function usage(): void {
  console.log(
    [
      "Amer Karim - gear train",
      "",
      'usage: gear-train --stages "20:40,15:45" --speed RPM --torque Nm [options]',
      "",
      "  --stages   driver:driven pairs, comma separated, in order",
      "  --speed    input speed in rpm",
      "  --torque   input torque in N m",
      "  --eff      efficiency of the whole train, 0-1 (default 1)",
      "  --json     machine readable output",
      "",
      'example: gear-train --stages "20:40,15:45" --speed 1500 --torque 12 --json',
    ].join("\n"),
  );
}

function parseStages(text: string): Stage[] {
  const stages: Stage[] = [];
  for (const chunk of text.split(",")) {
    const part = chunk.trim();
    if (!part) continue;
    const pieces = part.split(":");
    if (pieces.length !== 2) throw new GearError(`stage ${part} is not driver:driven`);
    const driver = Number(pieces[0]);
    const driven = Number(pieces[1]);
    stages.push({ driver, driven });
  }
  return stages;
}

function main(argv: string[]): number {
  let stagesText = "";
  let speedRpm = 0;
  let torque = 0;
  let efficiency = 1;
  let json = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];
    switch (arg) {
      case "--stages":
        stagesText = next ?? "";
        i += 1;
        break;
      case "--speed":
        speedRpm = Number(next);
        i += 1;
        break;
      case "--torque":
        torque = Number(next);
        i += 1;
        break;
      case "--eff":
        efficiency = Number(next);
        i += 1;
        break;
      case "--json":
        json = true;
        break;
      case "--help":
      case "-h":
        usage();
        return 0;
      default:
        console.error(`unknown option ${arg}`);
        usage();
        return 2;
    }
  }

  if (!stagesText || !(speedRpm > 0) || !(torque > 0)) {
    usage();
    return 2;
  }

  try {
    const result = analyseTrain(parseStages(stagesText), (speedRpm * 2 * Math.PI) / 60, torque, efficiency);
    if (json) {
      console.log(JSON.stringify({ status: "ok", ...result }));
    } else {
      console.log(formatSummary(result));
    }
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`error: ${message}`);
    if (json) console.log(JSON.stringify({ status: "error", message }));
    return 2;
  }
}

process.exit(main(process.argv.slice(2)));
