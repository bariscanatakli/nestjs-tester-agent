import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('status')
  getStatus() {
    return this.appService.getStatus();
  }

  @Get('analyze/:owner/:repo')
  async analyzeRepository(
    @Param('owner') owner: string,
    @Param('repo') repo: string,
  ) {
    return this.appService.analyzeRepository(owner, repo);
  }

  @Post('coverage/trigger/:prNumber')
  async triggerCoverageUpdate(@Param('prNumber') prNumber: string) {
    return this.appService.triggerCoverageUpdate(prNumber);
  }

  @Get('health')
  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: process.version,
    };
  }
}
