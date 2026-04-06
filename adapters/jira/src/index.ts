// ============================================================================
// Pinions Jira Adapter — Work Item Integration
// ============================================================================

import type { AdapterManifest, WorkItem, LinkedDocument } from '@pinions/task-model';
import { BaseAdapter, type AdapterContext, type WorkItemAdapter } from '@pinions/adapter-sdk';

export class JiraAdapter extends BaseAdapter implements WorkItemAdapter {
  readonly manifest: AdapterManifest = {
    id: 'jira',
    name: 'Jira Cloud',
    version: '1.0.0',
    system: 'jira',
    description: 'Atlassian Jira Cloud integration for story/issue intake',
    authMethods: ['oauth2', 'api_key', 'basic'],
    capabilities: [
      { name: 'get_story', type: 'read', description: 'Fetch a Jira issue by key' },
      { name: 'search_stories', type: 'read', description: 'Search Jira issues with JQL' },
      { name: 'update_story', type: 'write', description: 'Update a Jira issue' },
      { name: 'add_comment', type: 'write', description: 'Add comment to a Jira issue' },
    ],
    rateLimits: { requestsPerMinute: 60, requestsPerHour: 1000 },
    failureSemantics: 'retry',
    policyTags: ['planning', 'intake'],
  };

  private baseUrl = '';
  private initialized = false;

  async initialize(config: Record<string, unknown>): Promise<void> {
    this.baseUrl = (config.baseUrl as string) || 'https://your-org.atlassian.net';
    this.initialized = true;
  }

  async healthCheck(): Promise<{ healthy: boolean; message: string }> {
    return { healthy: this.initialized, message: this.initialized ? 'Jira adapter ready' : 'Not initialized' };
  }

  async shutdown(): Promise<void> {
    this.initialized = false;
  }

  protected async doExecute(
    capability: string,
    input: Record<string, unknown>,
    ctx: AdapterContext
  ): Promise<Record<string, unknown>> {
    switch (capability) {
      case 'get_story':
        return { workItem: await this.getWorkItem(input.id as string, ctx) };
      case 'search_stories':
        return { workItems: await this.searchWorkItems(input.query as string, ctx) };
      case 'update_story':
        await this.updateWorkItem(input.id as string, input.updates as Partial<WorkItem>, ctx);
        return { success: true };
      case 'add_comment':
        await this.addComment(input.id as string, input.comment as string, ctx);
        return { success: true };
      default:
        throw new Error(`Unknown capability: ${capability}`);
    }
  }

  async getWorkItem(id: string, _ctx: AdapterContext): Promise<WorkItem> {
    // MVP: Return mock data. In production, calls Jira REST API.
    return {
      id,
      source: { system: 'jira', externalId: id, url: `${this.baseUrl}/browse/${id}` },
      title: `[${id}] Implement user authentication flow`,
      description: 'As a user, I want to authenticate using OAuth2 so that my account is secure.\n\nThe implementation should support both email/password and social login providers (Google, GitHub).\n\nRequirements:\n- JWT token-based auth\n- Refresh token rotation\n- Rate limiting on login attempts\n- Session management',
      acceptanceCriteria: [
        'Users can sign up with email/password',
        'Users can login with Google OAuth',
        'Users can login with GitHub OAuth',
        'JWT tokens are issued on successful login',
        'Refresh tokens support rotation',
        'Failed login attempts are rate-limited',
        'Active sessions are tracked and manageable',
      ],
      labels: ['auth', 'security', 'backend', 'P1'],
      priority: 'high',
      assignee: 'dev@example.com',
      reporter: 'pm@example.com',
      linkedDocs: [
        { title: 'Auth Architecture Design', url: `${this.baseUrl}/wiki/auth-design`, source: 'confluence', type: 'architecture' },
        { title: 'OAuth2 Integration Guide', url: `${this.baseUrl}/wiki/oauth-guide`, source: 'confluence', type: 'design' },
      ],
      dependencies: ['PROJ-100'],
      relatedTickets: ['PROJ-199', 'PROJ-201'],
      owners: ['backend-team'],
      metadata: { sprint: 'Sprint 42', storyPoints: 8, epicKey: 'PROJ-50' },
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  async searchWorkItems(query: string, _ctx: AdapterContext): Promise<WorkItem[]> {
    // MVP: Return mock search results
    const mockItems = [
      this.createMockItem('PROJ-200', 'Implement user authentication flow', 'high', ['auth', 'backend']),
      this.createMockItem('PROJ-201', 'Add rate limiting to API endpoints', 'medium', ['api', 'security']),
      this.createMockItem('PROJ-202', 'Migrate database schema for v2', 'high', ['database', 'migration']),
      this.createMockItem('PROJ-203', 'Fix memory leak in worker process', 'critical', ['bug', 'performance']),
      this.createMockItem('PROJ-204', 'Add OpenTelemetry instrumentation', 'medium', ['observability']),
      this.createMockItem('PROJ-205', 'Update API docs for v2 endpoints', 'low', ['docs', 'api']),
    ];
    return mockItems.filter(i => 
      i.title.toLowerCase().includes(query.toLowerCase()) || 
      i.labels.some(l => l.toLowerCase().includes(query.toLowerCase()))
    );
  }

  async updateWorkItem(_id: string, _updates: Partial<WorkItem>, _ctx: AdapterContext): Promise<void> {
    // MVP: No-op
  }

  async addComment(_id: string, _comment: string, _ctx: AdapterContext): Promise<void> {
    // MVP: No-op
  }

  private createMockItem(id: string, title: string, priority: WorkItem['priority'], labels: string[]): WorkItem {
    return {
      id,
      source: { system: 'jira', externalId: id, url: `${this.baseUrl}/browse/${id}` },
      title,
      description: `Description for ${title}`,
      acceptanceCriteria: ['Criteria 1', 'Criteria 2'],
      labels,
      priority,
      linkedDocs: [],
      dependencies: [],
      relatedTickets: [],
      owners: ['team'],
      metadata: {},
      createdAt: new Date(Date.now() - 86400000 * Math.random() * 30).toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
}
