import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GitHubService } from './github/github.service';
import { CoverageService } from './coverage/coverage.service';
import { CoverageController } from './coverage/coverage.controller';
import { CoverageGateway } from './coverage/coverage.gateway';

@Module({
  imports: [],
  controllers: [AppController, CoverageController],
  providers: [AppService, GitHubService, CoverageService, CoverageGateway],
})
export class AppModule {}
