import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GitHubService } from './github/github.service';
import { CoverageService } from './coverage/coverage.service';
import { CoverageGateway } from './coverage/coverage.gateway';

describe('AppController', () => {
  let appController: AppController;

  // Mock services
  const mockGitHubService = {
    fetchRepository: jest.fn(),
    getRepositoryContents: jest.fn(),
    createPullRequest: jest.fn(),
  };

  const mockCoverageService = {
    getAllCoverageReports: jest.fn(),
    getCurrentCoverage: jest.fn(),
    savePRCoverage: jest.fn(),
  };

  const mockCoverageGateway = {
    getConnectedClientsCount: jest.fn().mockReturnValue(0),
    getSubscriptionsCount: jest.fn().mockReturnValue(0),
    broadcastCoverageUpdate: jest.fn(),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        {
          provide: GitHubService,
          useValue: mockGitHubService,
        },
        {
          provide: CoverageService,
          useValue: mockCoverageService,
        },
        {
          provide: CoverageGateway,
          useValue: mockCoverageGateway,
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return welcome message', () => {
      const result = appController.getHello();
      expect(result).toBe(
        'NestJS Tester Agent - AI-Powered Testing & Coverage Platform',
      );
    });
  });

  describe('status', () => {
    it('should return service status', () => {
      const result = appController.getStatus();
      expect(result).toEqual({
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
          connected_clients: 0,
          active_subscriptions: 0,
        },
        timestamp: expect.any(String) as string,
      });
    });
  });

  describe('health', () => {
    it('should return health status', () => {
      const result = appController.getHealth();
      expect(result).toEqual({
        status: 'ok',
        timestamp: expect.any(String) as string,
        uptime: expect.any(Number) as number,
        memory: expect.any(Object) as object,
        version: expect.any(String) as string,
      });
    });
  });

  describe('analyzeRepository', () => {
    it('should analyze repository', async () => {
      const mockRepo = {
        name: 'test-repo',
        description: 'Test repository',
        language: 'TypeScript',
        stargazers_count: 10,
        forks_count: 5,
        open_issues_count: 3,
      };

      const mockCoverage = {
        total: {
          statements: { pct: 85, covered: 17, total: 20 },
          branches: { pct: 80, covered: 8, total: 10 },
          functions: { pct: 90, covered: 9, total: 10 },
          lines: { pct: 85, covered: 17, total: 20 },
        },
        timestamp: '2025-01-19T10:00:00.000Z',
      };

      mockGitHubService.fetchRepository.mockResolvedValue(mockRepo);
      mockCoverageService.getCurrentCoverage.mockResolvedValue(mockCoverage);
      mockCoverageService.getAllCoverageReports.mockResolvedValue([
        mockCoverage,
      ]);

      const result = await appController.analyzeRepository('owner', 'repo');

      expect(result.repository.name).toBe('test-repo');
      expect(result.coverage.current).toEqual(mockCoverage);
      expect(mockGitHubService.fetchRepository).toHaveBeenCalledWith(
        'owner',
        'repo',
      );
    });
  });

  describe('triggerCoverageUpdate', () => {
    it('should trigger coverage update', async () => {
      const mockCoverage = {
        total: {
          statements: { pct: 85, covered: 17, total: 20 },
          branches: { pct: 80, covered: 8, total: 10 },
          functions: { pct: 90, covered: 9, total: 10 },
          lines: { pct: 85, covered: 17, total: 20 },
        },
        timestamp: '2025-01-19T10:00:00.000Z',
      };

      mockCoverageService.getCurrentCoverage.mockResolvedValue(mockCoverage);
      mockCoverageService.savePRCoverage.mockResolvedValue(undefined);

      const result = await appController.triggerCoverageUpdate('123');

      expect(result.success).toBe(true);
      expect(result.coverage).toEqual(mockCoverage);
      expect(mockCoverageService.savePRCoverage).toHaveBeenCalledWith(
        '123',
        mockCoverage,
      );
      expect(mockCoverageGateway.broadcastCoverageUpdate).toHaveBeenCalledWith(
        '123',
        mockCoverage,
      );
    });
  });
});
