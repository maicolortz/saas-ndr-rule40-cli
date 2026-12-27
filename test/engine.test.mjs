import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEMO_INPUT, buildCsvReport, computeSaasModel, csvCell } from "../src/index.mjs";

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI = path.join(DIR, "bin", "cli.mjs");

test("computes accurate ARR bridge, NDR, GRR, and Rule of 40 for Series A demo", () => {
  const res = computeSaasModel(DEMO_INPUT);
  assert.equal(res.metrics.endingArr, 8320000);
  assert.equal(res.metrics.netNewArr, 3520000);
  assert.equal(res.metrics.ndrPct, 119.17);
  assert.equal(res.metrics.grrPct, 91.04);
  assert.equal(res.metrics.quickRatio, 9.19);
  assert.equal(res.cohort.length, 12);
});

test("handles profitable zero-burn scenario with burnMultiple = 0", () => {
  const res = computeSaasModel({
    startArr: 3000000,
    newArr: 1200000,
    expArr: 300000,
    conArr: 50000,
    churnArr: 100000,
    gmPct: 85,
    smSpend: 700000,
    rdSpend: 600000,
    gaSpend: 300000,
  });
  assert.equal(res.metrics.netBurn, 0);
  assert.equal(res.metrics.burnMultiple, 0);
  assert.ok(res.metrics.netCashFlow > 0);
  assert.ok(res.metrics.ruleOf40 > 40);
});

test("neutralizes formula prefixes in OWASP-safe CSV export", () => {
  assert.equal(csvCell("=CMD('calc')"), "'=CMD('calc')");
  assert.equal(csvCell("+SUM(A1:A2)"), "'+SUM(A1:A2)");
  const model = computeSaasModel({ ...DEMO_INPUT, company: "=Malicious" });
  const csv = buildCsvReport(model);
  assert.ok(csv.includes("'=Malicious"));
});

test("handles zero gross losses safely without Infinity or NaN", () => {
  const res = computeSaasModel({ ...DEMO_INPUT, conArr: 0, churnArr: 0 });
  assert.equal(res.metrics.quickRatio, null);
  assert.equal(res.metrics.grrPct, 100);
});

test("CLI executes --demo, --demo --json, --in fixture, and --help cleanly", () => {
  const demo = execFileSync("node", [CLI, "--demo"], { encoding: "utf8" });
  assert.ok(demo.includes("https://tools.universomaoai.com/tools/saas-ndr-cohort-model/"));
  assert.ok(demo.includes("USD"));

  const jsonOut = JSON.parse(execFileSync("node", [CLI, "--demo", "--json"], { encoding: "utf8" }));
  assert.equal(jsonOut.metrics.endingArr, 8320000);

  const fixtureOut = JSON.parse(
    execFileSync("node", [CLI, "--in", path.join(DIR, "examples", "seed-saas.json"), "--json"], { encoding: "utf8" })
  );
  assert.equal(fixtureOut.metrics.endingArr, 3800000);

  const help = execFileSync("node", [CLI, "--help"], { encoding: "utf8" });
  assert.ok(help.includes("Usage:"));
});
