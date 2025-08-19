/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable, Logger } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { Octokit } from '@octokit/rest';

export interface GitHubRepository {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  // Add other properties as needed
}

@Injectable()
export class GitHubService {
  private readonly logger = new Logger(GitHubService.name);
  private octokit: Octokit;

  constructor() {
    this.octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN,
    });
  }

  async fetchRepository(
    owner: string,
    repo: string,
  ): Promise<GitHubRepository> {
    try {
      const { data } = await this.octokit.rest.repos.get({
        owner,
        repo,
      });
      this.logger.log(`Fetched repository: ${owner}/${repo}`);
      return data as GitHubRepository;
    } catch (error) {
      this.logger.error(`Failed to fetch repository ${owner}/${repo}:`, error);
      throw error;
    }
  }

  async getRepositoryContents(owner: string, repo: string, path: string = '') {
    try {
      const { data } = await this.octokit.rest.repos.getContent({
        owner,
        repo,
        path,
      });
      return data;
    } catch (error) {
      this.logger.error(
        `Failed to get contents for ${owner}/${repo}/${path}:`,
        error,
      );
      throw error;
    }
  }

  async createPullRequest(
    owner: string,
    repo: string,
    title: string,
    body: string,
    head: string,
    base: string = 'main',
  ) {
    try {
      const { data } = await this.octokit.rest.pulls.create({
        owner,
        repo,
        title,
        body,
        head,
        base,
      });
      this.logger.log(`Created PR #${data.number}: ${title}`);
      return data;
    } catch (error) {
      this.logger.error(`Failed to create PR:`, error);
      throw error;
    }
  }

  async getPullRequest(owner: string, repo: string, pullNumber: number) {
    try {
      const { data } = await this.octokit.rest.pulls.get({
        owner,
        repo,
        pull_number: pullNumber,
      });
      return data;
    } catch (error) {
      this.logger.error(`Failed to get PR #${pullNumber}:`, error);
      throw error;
    }
  }

  async listPullRequests(
    owner: string,
    repo: string,
    state: 'open' | 'closed' | 'all' = 'open',
  ) {
    try {
      const { data } = await this.octokit.rest.pulls.list({
        owner,
        repo,
        state,
      });
      return data;
    } catch (error) {
      this.logger.error(`Failed to list PRs:`, error);
      throw error;
    }
  }

  async addPullRequestComment(
    owner: string,
    repo: string,
    pullNumber: number,
    body: string,
  ) {
    try {
      const { data } = await this.octokit.rest.issues.createComment({
        owner,
        repo,
        issue_number: pullNumber,
        body,
      });
      this.logger.log(`Added comment to PR #${pullNumber}`);
      return data;
    } catch (error) {
      this.logger.error(`Failed to add comment to PR #${pullNumber}:`, error);
      throw error;
    }
  }
}
