import * as fs from 'fs';
import * as path from 'path';

interface CoverageMetric {
  total: number;
  covered: number;
  skipped: number;
  pct: number;
}

interface CoverageSummary {
  total: {
    statements: CoverageMetric;
    branches: CoverageMetric;
    functions: CoverageMetric;
    lines: CoverageMetric;
  };
}

const summaryPath = path.join(
  __dirname,
  '..',
  'coverage',
  'coverage-summary.json',
);

if (!fs.existsSync(summaryPath)) {
  console.error('Coverage summary not found. Did you run tests?');
  process.exit(1);
}

const json = JSON.parse(
  fs.readFileSync(summaryPath, 'utf8'),
) as CoverageSummary;
const total = json.total;

const lines = [
  `**Coverage Summary**`,
  ``,
  `- Statements: ${total.statements.pct}%`,
  `- Branches:   ${total.branches.pct}%`,
  `- Functions:  ${total.functions.pct}%`,
  `- Lines:      ${total.lines.pct}%`,
];

console.log(lines.join('\n'));
