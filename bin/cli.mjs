#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { DEMO_INPUT, buildCsvReport, computeSaasModel } from "../src/index.mjs";

function printHelp() {
  console.log(`saas-ndr-rule40-cli — SaaS ARR Bridge, NDR/GRR, Magic Number & Rule of 40 CLI

Usage:
  node bin/cli.mjs --demo [--json] [--csv]
  node bin/cli.mjs --in <scenario.json> [--json] [--csv]
  node bin/cli.mjs --help

Flags:
  --demo        Run Series A synthetic SaaS ARR bridge scenario
  --in <path>   Load custom JSON scenario file
  --json        Output structured JSON report
  --csv         Output OWASP-safe CSV summary report
  --help        Show this help message
`);
}

function parseArgs(argv) {
  const args = { demo: false, json: false, csv: false, help: false, inPath: null };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--demo") args.demo = true;
    else if (token === "--json") args.json = true;
    else if (token === "--csv") args.csv = true;
    else if (token === "--help" || token === "-h") args.help = true;
    else if (token === "--in" && argv[i + 1]) args.inPath = argv[++i];
    else throw new Error(`Unknown flag: ${token}`);
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (!args.demo && !args.inPath)) {
    printHelp();
    return;
  }

  const input = args.demo
    ? DEMO_INPUT
    : JSON.parse(fs.readFileSync(path.resolve(args.inPath), "utf8"));
  const result = computeSaasModel(input);

  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  if (args.csv) {
    console.log(buildCsvReport(result));
    return;
  }

  const m = result.metrics;
  console.log("saas-ndr-rule40-cli — SaaS NDR & Rule of 40 Report (USD)");
  console.log("--------------------------------------------------------");
  console.log(`Scenario        : ${result.company}`);
  console.log(`ARR Bridge      : ${result.formatted.startArr} -> ${result.formatted.endingArr} (Net New: ${result.formatted.netNewArr}, ${m.arrGrowthPct.toFixed(2)}%)`);
  console.log(`NDR / GRR       : ${m.ndrPct.toFixed(2)}% / ${m.grrPct.toFixed(2)}%`);
  console.log(`Quick Ratio     : ${m.quickRatio === null ? "No churn" : `${m.quickRatio.toFixed(2)}x`}`);
  console.log(`Magic Number    : ${m.magicNumber === null ? "N/A" : `${m.magicNumber.toFixed(2)}x`}`);
  console.log(`Gross Profit    : ${result.formatted.grossProfit} vs OpEx ${result.formatted.totalOpex}`);
  console.log(`Net Cash / Burn : ${result.formatted.netCashFlow} (${m.cashMarginPct.toFixed(2)}% margin)`);
  console.log(`Burn Multiple   : ${m.burnMultiple === null ? "Unbounded" : `${m.burnMultiple.toFixed(2)}x`}`);
  console.log(`Rule of 40      : ${m.ruleOf40.toFixed(2)}% (${m.healthBand})`);
  console.log("");
  console.log("Interactive browser tool ($0.00 USD):");
  console.log("https://tools.universomaoai.com/tools/saas-ndr-cohort-model/");
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
