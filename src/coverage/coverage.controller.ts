import {
  Controller,
  Get,
  Param,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { CoverageService, CoverageSummary } from './coverage.service';

@Controller('coverage')
export class CoverageController {
  constructor(private readonly coverageService: CoverageService) {}

  @Get('dashboard')
  async getDashboard() {
    try {
      const coverageData = await this.coverageService.getAllCoverageReports();
      return {
        success: true,
        data: coverageData,
        count: coverageData.length,
      };
    } catch (error) {
      throw new HttpException(
        'Failed to get coverage dashboard',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('current')
  async getCurrentCoverage() {
    try {
      const coverage = await this.coverageService.getCurrentCoverage();
      if (!coverage) {
        throw new HttpException(
          'No current coverage data found',
          HttpStatus.NOT_FOUND,
        );
      }
      return {
        success: true,
        data: coverage,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Failed to get current coverage',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('pr/:prNumber')
  async getPRCoverage(@Param('prNumber') prNumber: string) {
    try {
      const coverage = await this.coverageService.getPRCoverage(prNumber);
      if (!coverage) {
        throw new HttpException(
          `Coverage report not found for PR ${prNumber}`,
          HttpStatus.NOT_FOUND,
        );
      }
      return {
        success: true,
        data: coverage,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to get coverage for PR ${prNumber}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('compare')
  async compareCoverage(
    @Query('base') basePR: string,
    @Query('compare') comparePR: string,
  ) {
    if (!basePR || !comparePR) {
      throw new HttpException(
        'Both base and compare PR numbers are required',
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      const comparison = await this.coverageService.compareCoverage(
        basePR,
        comparePR,
      );
      return {
        success: true,
        data: comparison,
      };
    } catch (error) {
      throw new HttpException(
        `Failed to compare coverage between PR ${basePR} and ${comparePR}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('markdown/:prNumber')
  async getCoverageMarkdown(
    @Param('prNumber') prNumber: string,
    @Query('previousPR') previousPR?: string,
  ) {
    try {
      const coverage = await this.coverageService.getPRCoverage(prNumber);
      if (!coverage) {
        throw new HttpException(
          `Coverage report not found for PR ${prNumber}`,
          HttpStatus.NOT_FOUND,
        );
      }

      let previousCoverage: CoverageSummary | undefined;
      if (previousPR) {
        previousCoverage =
          (await this.coverageService.getPRCoverage(previousPR)) || undefined;
      }

      const markdown = this.coverageService.generateCoverageMarkdown(
        coverage,
        previousCoverage,
      );

      return {
        success: true,
        data: {
          markdown,
          prNumber,
          previousPR,
        },
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to generate markdown for PR ${prNumber}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
