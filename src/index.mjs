/**
 * saas-ndr-rule40-cli — Zero-dependency SaaS ARR bridge, NDR/GRR, Quick Ratio,
 * Magic Number, Burn Multiple, Rule of 40, and 12-month cohort engine.
 * Strict offline arithmetic; explicit USD output formatting.
 */

export const DEMO_INPUT = {
  company: "Northstar Cloud (Series A Benchmark)",
  startArr: 4800000,
  newArr: 2600000,
  expArr: 1350000,
  conArr: 190000,
  churnArr: 240000,
  gmPct: 81.5,
  smSpend: 2800000,
  rdSpend: 2200000,
  gaSpend: 920000,
};

function clampNum(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  if (max !== undefined && n > max) return max;
  return n < min ? min : n;
}

export function formatUsd(value, decimals = 0) {
  const n = Number.isFinite(Number(value)) ? Number(value) : 0;
  const sign = n < 0 ? "-" : "";
  const [intPart, fracPart] = Math.abs(n).toFixed(decimals).split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}$${decimals > 0 ? `${grouped}.${fracPart}` : grouped} USD`;
}

export function csvCell(value) {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function computeSaasModel(raw) {
  if (!raw || typeof raw !== "object") {
    throw new Error("Input must be a valid scenario object");
  }
  const startArr = clampNum(raw.startArr, 1);
  const newArr = clampNum(raw.newArr, 0);
  const expArr = clampNum(raw.expArr, 0);
  const conArr = clampNum(raw.conArr, 0);
  const churnArr = clampNum(raw.churnArr, 0);
  const gmPct = clampNum(raw.gmPct, 0, 99.9);
  const smSpend = clampNum(raw.smSpend, 0);
  const rdSpend = clampNum(raw.rdSpend, 0);
  const gaSpend = clampNum(raw.gaSpend, 0);

  const grossAdds = newArr + expArr;
  const grossLosses = conArr + churnArr;
  const endingArr = Math.max(0, startArr + grossAdds - grossLosses);
  const netNewArr = endingArr - startArr;
  const arrGrowthPct = (netNewArr / startArr) * 100;

  const retainedWithExp = Math.max(0, startArr + expArr - grossLosses);
  const retainedGross = Math.max(0, startArr - grossLosses);
  const ndrPct = (retainedWithExp / startArr) * 100;
  const grrPct = Math.min(100, (retainedGross / startArr) * 100);

  const quickRatio = grossLosses > 0 ? grossAdds / grossLosses : grossAdds > 0 ? null : 0;
  const magicNumber = smSpend > 0 ? netNewArr / smSpend : null;

  const avgArr = (startArr + endingArr) / 2;
  const grossProfit = avgArr * (gmPct / 100);
  const totalOpex = smSpend + rdSpend + gaSpend;
  const netCashFlow = grossProfit - totalOpex;
  const netBurn = netCashFlow < 0 ? -netCashFlow : 0;
  const cashMarginPct = avgArr > 0 ? (netCashFlow / avgArr) * 100 : 0;
  const burnMultiple = netBurn === 0 ? 0 : netNewArr > 0 ? netBurn / netNewArr : null;
  const ruleOf40 = arrGrowthPct + cashMarginPct;

  const expRateM = Math.pow(1 + expArr / startArr, 1 / 12) - 1;
  const lossRatio = grossLosses / startArr;
  const lossRateM = lossRatio < 1 ? 1 - Math.pow(1 - lossRatio, 1 / 12) : 0.99;
  const newMonthlySlice = newArr / 12;

  const cohort = [];
  let running = startArr;
  for (let m = 1; m <= 12; m += 1) {
    const opening = running;
    const mExp = opening * expRateM;
    const mLoss = opening * lossRateM;
    const closing = Math.max(0, opening + mExp - mLoss + newMonthlySlice);
    cohort.push({
      month: m,
      openingArr: Math.round(opening * 100) / 100,
      expansionArr: Math.round(mExp * 100) / 100,
      lossArr: Math.round(mLoss * 100) / 100,
      newArr: Math.round(newMonthlySlice * 100) / 100,
      closingArr: Math.round(closing * 100) / 100,
      monthlyGp: Math.round((closing / 12) * (gmPct / 100) * 100) / 100,
    });
    running = closing;
  }

  let healthBand = "Watchlist";
  if (ruleOf40 >= 40 && ndrPct >= 110) healthBand = "Efficient Growth";
  else if (ruleOf40 >= 25 && ndrPct >= 95) healthBand = "Balanced Scaling";

  return {
    company: String(raw.company || "Unnamed SaaS Scenario"),
    inputs: { startArr, newArr, expArr, conArr, churnArr, gmPct, smSpend, rdSpend, gaSpend },
    metrics: {
      grossAdds: round2(grossAdds),
      grossLosses: round2(grossLosses),
      endingArr: round2(endingArr),
      netNewArr: round2(netNewArr),
      arrGrowthPct: round2(arrGrowthPct),
      ndrPct: round2(ndrPct),
      grrPct: round2(grrPct),
      quickRatio: quickRatio === null ? null : round2(quickRatio),
      magicNumber: magicNumber === null ? null : round2(magicNumber),
      avgArr: round2(avgArr),
      grossProfit: round2(grossProfit),
      totalOpex: round2(totalOpex),
      netCashFlow: round2(netCashFlow),
      netBurn: round2(netBurn),
      cashMarginPct: round2(cashMarginPct),
      burnMultiple: burnMultiple === null ? null : round2(burnMultiple),
      ruleOf40: round2(ruleOf40),
      healthBand,
    },
    formatted: {
      startArr: formatUsd(startArr),
      endingArr: formatUsd(endingArr),
      netNewArr: formatUsd(netNewArr),
      grossProfit: formatUsd(grossProfit),
      totalOpex: formatUsd(totalOpex),
      netCashFlow: formatUsd(netCashFlow),
      netBurn: formatUsd(netBurn),
    },
    cohort,
  };
}

export function buildCsvReport(model) {
  const m = model.metrics;
  const rows = [
    ["Metric", "Value", "Notes"],
    ["Company", model.company, "Scenario label"],
    ["Starting ARR", model.formatted.startArr, "Annualized baseline"],
    ["Ending ARR", model.formatted.endingArr, "ARR bridge result"],
    ["Net New ARR", model.formatted.netNewArr, `${m.arrGrowthPct.toFixed(2)}% YoY`],
    ["NDR (%)", `${m.ndrPct.toFixed(2)}%`, "Net Dollar Retention"],
    ["GRR (%)", `${m.grrPct.toFixed(2)}%`, "Gross Revenue Retention"],
    ["Quick Ratio", m.quickRatio === null ? "No churn" : `${m.quickRatio.toFixed(2)}x`, "Gross Adds / Gross Losses"],
    ["Magic Number", m.magicNumber === null ? "N/A" : `${m.magicNumber.toFixed(2)}x`, "Net New ARR / S&M"],
    ["Burn Multiple", m.burnMultiple === null ? "Unbounded" : `${m.burnMultiple.toFixed(2)}x`, "Net Burn / Net New ARR"],
    ["Rule of 40", `${m.ruleOf40.toFixed(2)}%`, "ARR Growth + Cash Margin"],
  ];
  return rows.map((row) => row.map(csvCell).join(",")).join("\n");
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
