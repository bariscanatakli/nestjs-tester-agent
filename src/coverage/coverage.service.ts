import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface CoverageSummary {
  total: {
    statements: { pct: number; covered: number; total: number };
    branches: { pct: number; covered: number; total: number };
    functions: { pct: number; covered: number; total: number };
    lines: { pct: number; covered: number; total: number };
  };
  timestamp: string;
  prNumber?: string;
}

export interface CoverageDiff {
  statements: number;
  branches: number;
  functions: number;
  lines: number;
}

@Injectable()
export class CoverageService {
  private readonly logger = new Logger(CoverageService.name);
  private readonly coverageHistoryDir = path.join(
    process.cwd(),
    'coverage-history',
  );

  constructor() {
    this.ensureCoverageHistoryDir();
  }

  private ensureCoverageHistoryDir() {
    if (!fs.existsSync(this.coverageHistoryDir)) {
      fs.mkdirSync(this.coverageHistoryDir, { recursive: true });
      this.logger.log('Created coverage history directory');
    }
  }

  async getAllCoverageReports(): Promise<CoverageSummary[]> {
    try {
      if (!fs.existsSync(this.coverageHistoryDir)) {
        return [];
      }

      const reports = fs
        .readdirSync(this.coverageHistoryDir)
        .filter((dir) => dir.startsWith('pr-'))
        .map((dir) => this.loadCoverageReport(dir))
        .filter((report) => report !== null)
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
        );

      return reports;
    } catch (error) {
      this.logger.error('Failed to get all coverage reports:', error);
      return [];
    }
  }

  async getPRCoverage(prNumber: string): Promise<CoverageSummary | null> {
    try {
      const reportPath = path.join(
        this.coverageHistoryDir,
        `pr-${prNumber}`,
        'coverage-summary.json',
      );

      if (!fs.existsSync(reportPath)) {
        this.logger.warn(`Coverage report not found for PR ${prNumber}`);
        return null;
      }

      const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
      return {
        ...report,
        prNumber,
      };
    } catch (error) {
      this.logger.error(`Failed to get PR coverage for ${prNumber}:`, error);
      return null;
    }
  }

  async savePRCoverage(prNumber: string, coverage: any): Promise<void> {
    try {
      const prDir = path.join(this.coverageHistoryDir, `pr-${prNumber}`);

      if (!fs.existsSync(prDir)) {
        fs.mkdirSync(prDir, { recursive: true });
      }

      const summaryPath = path.join(prDir, 'coverage-summary.json');
      const summaryData = {
        ...coverage,
        timestamp: new Date().toISOString(),
        prNumber,
      };

      fs.writeFileSync(summaryPath, JSON.stringify(summaryData, null, 2));
      this.logger.log(`Saved coverage report for PR ${prNumber}`);
    } catch (error) {
      this.logger.error(`Failed to save PR coverage for ${prNumber}:`, error);
      throw error;
    }
  }

  async compareCoverage(
    basePR: string,
    comparePR: string,
  ): Promise<{
    base: CoverageSummary | null;
    compare: CoverageSummary | null;
    diff: CoverageDiff | null;
  }> {
    try {
      const baseCoverage = await this.getPRCoverage(basePR);
      const compareCoverage = await this.getPRCoverage(comparePR);

      if (!baseCoverage || !compareCoverage) {
        return {
          base: baseCoverage,
          compare: compareCoverage,
          diff: null,
        };
      }

      const diff = this.calculateCoverageDiff(baseCoverage, compareCoverage);

      return {
        base: baseCoverage,
        compare: compareCoverage,
        diff,
      };
    } catch (error) {
      this.logger.error(
        `Failed to compare coverage between PR ${basePR} and ${comparePR}:`,
        error,
      );
      throw error;
    }
  }

  private calculateCoverageDiff(
    base: CoverageSummary,
    compare: CoverageSummary,
  ): CoverageDiff {
    return {
      statements: Number(
        (compare.total.statements.pct - base.total.statements.pct).toFixed(2),
      ),
      branches: Number(
        (compare.total.branches.pct - base.total.branches.pct).toFixed(2),
      ),
      functions: Number(
        (compare.total.functions.pct - base.total.functions.pct).toFixed(2),
      ),
      lines: Number(
        (compare.total.lines.pct - base.total.lines.pct).toFixed(2),
      ),
    };
  }

  private loadCoverageReport(prDir: string): CoverageSummary | null {
    try {
      const reportPath = path.join(
        this.coverageHistoryDir,
        prDir,
        'coverage-summary.json',
      );

      if (!fs.existsSync(reportPath)) {
        return null;
      }

      const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
      return report;
    } catch (error) {
      this.logger.error(`Failed to load coverage report from ${prDir}:`, error);
      return null;
    }
  }

  async getCurrentCoverage(): Promise<CoverageSummary | null> {
    try {
      const coveragePath = path.join(
        process.cwd(),
        'coverage',
        'coverage-summary.json',
      );

      if (!fs.existsSync(coveragePath)) {
        this.logger.warn('Current coverage summary not found');
        return null;
      }

      const coverage = JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
      return {
        ...coverage,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('Failed to get current coverage:', error);
      return null;
    }
  }

  generateCoverageMarkdown(
    coverage: CoverageSummary,
    previousCoverage?: CoverageSummary,
  ): string {
    const { total } = coverage;

    let markdown = `## 📊 Test Coverage Report\n\n`;
    markdown += `| Metric | Coverage | Covered | Total |\n`;
    markdown += `|--------|----------|---------|-------|\n`;
    markdown += `| **Statements** | ${total.statements.pct}% | ${total.statements.covered} | ${total.statements.total} |\n`;
    markdown += `| **Branches** | ${total.branches.pct}% | ${total.branches.covered} | ${total.branches.total} |\n`;
    markdown += `| **Functions** | ${total.functions.pct}% | ${total.functions.covered} | ${total.functions.total} |\n`;
    markdown += `| **Lines** | ${total.lines.pct}% | ${total.lines.covered} | ${total.lines.total} |\n\n`;

    if (previousCoverage) {
      const diff = this.calculateCoverageDiff(previousCoverage, coverage);
      markdown += `### 📈 Coverage Changes\n\n`;

      const formatDiff = (value: number) => {
        if (value > 0) return `+${value}% 📈`;
        if (value < 0) return `${value}% 📉`;
        return `${value}% ➡️`;
      };

      markdown += `| Metric | Change |\n`;
      markdown += `|--------|--------|\n`;
      markdown += `| **Statements** | ${formatDiff(diff.statements)} |\n`;
      markdown += `| **Branches** | ${formatDiff(diff.branches)} |\n`;
      markdown += `| **Functions** | ${formatDiff(diff.functions)} |\n`;
      markdown += `| **Lines** | ${formatDiff(diff.lines)} |\n\n`;
    }

    markdown += `*Generated on ${new Date(coverage.timestamp).toLocaleString()}*`;

    return markdown;
  }
}
