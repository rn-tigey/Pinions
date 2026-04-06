// ============================================================================
// Pinions GitHub Adapter — Source Control Integration
// ============================================================================

import type { AdapterManifest, RepoReference } from '@pinions/task-model';
import {
  BaseAdapter,
  type AdapterContext,
  type SourceControlAdapter,
  type FileChange,
  type PRCreateRequest,
  type PRCreateResponse,
  type CodeSearchResult,
} from '@pinions/adapter-sdk';

export class GitHubAdapter extends BaseAdapter implements SourceControlAdapter {
  readonly manifest: AdapterManifest = {
    id: 'github',
    name: 'GitHub',
    version: '1.0.0',
    system: 'github',
    description: 'GitHub integration for source control, PRs, and code search',
    authMethods: ['oauth2', 'token', 'service_account'],
    capabilities: [
      { name: 'list_repos', type: 'read', description: 'List accessible repositories' },
      { name: 'get_repo', type: 'read', description: 'Get repository details' },
      { name: 'clone_repo', type: 'read', description: 'Clone a repository' },
      { name: 'search_code', type: 'read', description: 'Search code across repos' },
      { name: 'get_file', type: 'read', description: 'Get file content' },
      { name: 'create_branch', type: 'write', description: 'Create a new branch' },
      { name: 'commit_push', type: 'write', description: 'Commit and push changes' },
      { name: 'create_pr', type: 'write', description: 'Create a pull request' },
    ],
    rateLimits: { requestsPerMinute: 30, requestsPerHour: 5000 },
    failureSemantics: 'retry',
    policyTags: ['source_control', 'code'],
  };

  private org = '';
  private initialized = false;

  async initialize(config: Record<string, unknown>): Promise<void> {
    this.org = (config.org as string) || 'your-org';
    this.initialized = true;
  }

  async healthCheck(): Promise<{ healthy: boolean; message: string }> {
    return { healthy: this.initialized, message: this.initialized ? 'GitHub adapter ready' : 'Not initialized' };
  }

  async shutdown(): Promise<void> { this.initialized = false; }

  protected async doExecute(capability: string, input: Record<string, unknown>, ctx: AdapterContext): Promise<Record<string, unknown>> {
    switch (capability) {
      case 'list_repos': return { repos: await this.listRepos(ctx) };
      case 'get_repo': return { repo: await this.getRepo(input.id as string, ctx) };
      case 'search_code': return { files: await this.searchCode(input.repoId as string, input.query as string, ctx) };
      case 'get_file': return { content: await this.getFileContent(input.repoId as string, input.path as string, input.ref as string, ctx) };
      case 'create_pr': return await this.createPR(input.repoId as string, input.pr as PRCreateRequest, ctx) as unknown as Record<string, unknown>;
      default: throw new Error(`Unknown capability: ${capability}`);
    }
  }

  async listRepos(_ctx: AdapterContext): Promise<RepoReference[]> {
    return [
      { id: 'repo-1', name: 'auth-service', fullName: `${this.org}/auth-service`, url: `https://github.com/${this.org}/auth-service`, defaultBranch: 'main', role: 'primary', language: 'typescript', framework: 'express', ownership: { team: 'backend', codeOwners: ['@lead-dev'], reviewers: ['@senior-dev', '@staff-eng'] } },
      { id: 'repo-2', name: 'api-gateway', fullName: `${this.org}/api-gateway`, url: `https://github.com/${this.org}/api-gateway`, defaultBranch: 'main', role: 'secondary', language: 'typescript', framework: 'fastify' },
      { id: 'repo-3', name: 'web-app', fullName: `${this.org}/web-app`, url: `https://github.com/${this.org}/web-app`, defaultBranch: 'main', role: 'secondary', language: 'typescript', framework: 'react' },
      { id: 'repo-4', name: 'shared-libs', fullName: `${this.org}/shared-libs`, url: `https://github.com/${this.org}/shared-libs`, defaultBranch: 'main', role: 'dependency', language: 'typescript' },
      { id: 'repo-5', name: 'infra-configs', fullName: `${this.org}/infra-configs`, url: `https://github.com/${this.org}/infra-configs`, defaultBranch: 'main', role: 'secondary', language: 'yaml' },
    ];
  }

  async getRepo(id: string, ctx: AdapterContext): Promise<RepoReference> {
    const repos = await this.listRepos(ctx);
    return repos.find(r => r.id === id) || repos[0];
  }

  async cloneRepo(_id: string, _targetPath: string, _ctx: AdapterContext): Promise<string> {
    return '/tmp/pinions-workspace/repo';
  }

  async createBranch(_repoId: string, _branchName: string, _baseBranch: string, _ctx: AdapterContext): Promise<void> {}

  async commitAndPush(_repoId: string, _branch: string, _message: string, _files: FileChange[], _ctx: AdapterContext): Promise<string> {
    return 'abc123def456';
  }

  async createPR(_repoId: string, pr: PRCreateRequest, _ctx: AdapterContext): Promise<PRCreateResponse> {
    return { number: 42, url: `https://api.github.com/repos/${this.org}/auth-service/pulls/42`, htmlUrl: `https://github.com/${this.org}/auth-service/pull/42` };
  }

  async getFileContent(_repoId: string, path: string, _ref: string, _ctx: AdapterContext): Promise<string> {
    return `// File: ${path}\n// Content would be fetched from GitHub API\nexport default {};`;
  }

  async searchCode(_repoId: string, query: string, _ctx: AdapterContext): Promise<CodeSearchResult[]> {
    return [
      { file: 'src/auth/handler.ts', line: 42, content: `export async function authenticate(req: Request) { // ${query}`, score: 0.95 },
      { file: 'src/auth/jwt.ts', line: 15, content: `export function createToken(payload: JWTPayload) {`, score: 0.88 },
      { file: 'src/middleware/auth.ts', line: 8, content: `export const authMiddleware = async (req, res, next) => {`, score: 0.82 },
      { file: 'tests/auth.test.ts', line: 1, content: `describe('Authentication', () => {`, score: 0.75 },
    ];
  }
}
