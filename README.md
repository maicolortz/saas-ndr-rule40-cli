# saas-ndr-rule40-cli

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js >=18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)
![Dependencies: 0](https://img.shields.io/badge/dependencies-0-informational.svg)
![Network: Offline](https://img.shields.io/badge/network-offline%20local-black.svg)

Zero-dependency Node.js (ESM) CLI modeling B2B SaaS **ARR bridges**, **NDR**, **GRR**, **Quick Ratio**, **Magic Number**, **Burn Multiple**, **Rule of 40**, and **12-month cohort rollups** strictly offline. Includes OWASP-safe CSV export. Illustrative arithmetic model only — not financial or audit advice.

- **Interactive Browser Tool (`$0.00 USD`):** [SaaS NDR & Cohort Model](https://tools.universomaoai.com/tools/saas-ndr-cohort-model/)

## Quickstart

```bash
git clone https://github.com/maicolortz/saas-ndr-rule40-cli.git
cd saas-ndr-rule40-cli
node --test

# Run synthetic Series A ARR bridge scenario
node bin/cli.mjs --demo

# JSON or OWASP-safe CSV output
node bin/cli.mjs --demo --json
node bin/cli.mjs --demo --csv

# Run custom seed fixture
node bin/cli.mjs --in examples/seed-saas.json
```

## Worked Output (`node bin/cli.mjs --demo`)

| Metric | Value | Notes |
| :--- | ---: | :--- |
| ARR bridge (Start -> End) | `$4,800,000 USD` -> `$8,320,000 USD` | Net New ARR `$3,520,000 USD` (`73.33%` YoY) |
| NDR / GRR | `119.17%` / `91.04%` | Expansion and churn retention metrics |
| Quick Ratio / Magic Number | `9.19x` / `1.26x` | Gross adds over losses; net new over S&M |
| Gross Profit vs OpEx | `$5,346,400 USD` vs `$5,920,000 USD` | Net cash burn `-$573,600 USD` (`-8.74%` margin) |
| Burn Multiple | `0.16x` | Net burn divided by net new ARR |
| Rule of 40 | `64.59%` | Band: `Efficient Growth` |

## Browser Tool & Offline Pack (Explicit USD)

| Edition | Pricing (One-Time USD) | Included Capabilities |
| :--- | :--- | :--- |
| **MIT Open-Source CLI (`this repo`)** | `$0.00 USD` | Offline ARR bridge, NDR/GRR, Rule of 40 & CSV CLI |
| **Local Browser Tool** | `$0.00 USD` | Interactive browser SaaS NDR & 12-month cohort workbench |
| **SaaS NDR & Cohort CFO Pack** | `$79.00 USD` | Standalone offline HTML workbook, board deck sheet & preset scenarios |

- Open the browser tool or review the CFO Pack: [https://tools.universomaoai.com/tools/saas-ndr-cohort-model/](https://tools.universomaoai.com/tools/saas-ndr-cohort-model/)

## License

MIT License. See [LICENSE](./LICENSE).
