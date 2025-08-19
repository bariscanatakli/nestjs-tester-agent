import { Injectable, Logger } from '@nestjs/common';
import { GitHubService } from './github/github.service';
import { CoverageService } from './coverage/coverage.service';
import { CoverageGateway } from './coverage/coverage.gateway';

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);

  constructor(
    private readonly githubService: GitHubService,
    private readonly coverageService: CoverageService,
    private readonly coverageGateway: CoverageGateway,
  ) {}

  getHello(): string {
    return 'NestJS Tester Agent - AI-Powered Testing & Coverage Platform';
  }

  getStatus() {
    return {
      service: 'NestJS Tester Agent',
      status: 'running',
      features: [
        'GitHub Repository Integration',
        'AI-Powered Code Analysis',
        'Real-time Coverage Tracking',
        'Automated PR Management',
        'Dynamic Coverage Dashboard',
      ],
      websocket: {
        connected_clients: this.coverageGateway.getConnectedClientsCount(),
        active_subscriptions: this.coverageGateway.getSubscriptionsCount(),
      },
      timestamp: new Date().toISOString(),
    };
  }

  async analyzeRepository(owner: string, repo: string) {
    try {
      this.logger.log(`Starting repository analysis: ${owner}/${repo}`);

      // Fetch repository data
      const repoData = await this.githubService.fetchRepository(owner, repo);

      // Get current coverage if available
      const currentCoverage = await this.coverageService.getCurrentCoverage();

      // Get recent coverage reports
      const coverageHistory =
        await this.coverageService.getAllCoverageReports();

      return {
        repository: {
          name: repoData.name,
          description: repoData.description,
          language: repoData.language,
          stars: repoData.stargazers_count,
          forks: repoData.forks_count,
          open_issues: repoData.open_issues_count,
        },
        coverage: {
          current: currentCoverage,
          history: coverageHistory.slice(0, 10), // Last 10 reports
        },
        analysis: {
          status: 'completed',
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      this.logger.error(
        `Failed to analyze repository ${owner}/${repo}:`,
        error,
      );
      throw error;
    }
  }

  async triggerCoverageUpdate(prNumber: string) {
    try {
      const coverage = await this.coverageService.getCurrentCoverage();
      if (coverage) {
        // Save coverage for this PR
        await this.coverageService.savePRCoverage(prNumber, coverage);

        // Broadcast update via WebSocket
        this.coverageGateway.broadcastCoverageUpdate(prNumber, coverage);

        this.logger.log(`Coverage updated for PR ${prNumber}`);
        return { success: true, coverage };
      }

      return { success: false, message: 'No coverage data available' };
    } catch (error) {
      this.logger.error(
        `Failed to trigger coverage update for PR ${prNumber}:`,
        error,
      );
      throw error;
    }
  }
}
