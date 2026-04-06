// ============================================================================
// Pinions Confluence Adapter — Documentation Integration
// ============================================================================

import type { AdapterManifest, DocumentContext } from '@pinions/task-model';
import { BaseAdapter, type AdapterContext, type DocumentAdapter } from '@pinions/adapter-sdk';

export class ConfluenceAdapter extends BaseAdapter implements DocumentAdapter {
  readonly manifest: AdapterManifest = {
    id: 'confluence',
    name: 'Confluence Cloud',
    version: '1.0.0',
    system: 'confluence',
    description: 'Atlassian Confluence integration for documentation retrieval',
    authMethods: ['oauth2', 'api_key', 'basic'],
    capabilities: [
      { name: 'search_documents', type: 'read', description: 'Search Confluence pages' },
      { name: 'get_document', type: 'read', description: 'Fetch a specific Confluence page' },
    ],
    rateLimits: { requestsPerMinute: 60 },
    failureSemantics: 'retry',
    policyTags: ['docs', 'knowledge'],
  };

  private baseUrl = '';
  private initialized = false;

  async initialize(config: Record<string, unknown>): Promise<void> {
    this.baseUrl = (config.baseUrl as string) || 'https://your-org.atlassian.net/wiki';
    this.initialized = true;
  }

  async healthCheck(): Promise<{ healthy: boolean; message: string }> {
    return { healthy: this.initialized, message: this.initialized ? 'Confluence adapter ready' : 'Not initialized' };
  }

  async shutdown(): Promise<void> { this.initialized = false; }

  protected async doExecute(capability: string, input: Record<string, unknown>, ctx: AdapterContext): Promise<Record<string, unknown>> {
    switch (capability) {
      case 'search_documents':
        return { documents: await this.searchDocuments(input.query as string, ctx) };
      case 'get_document':
        return { document: await this.getDocument(input.id as string, ctx) };
      default:
        throw new Error(`Unknown capability: ${capability}`);
    }
  }

  async searchDocuments(query: string, _ctx: AdapterContext): Promise<DocumentContext[]> {
    return [
      {
        title: 'Authentication Architecture Design',
        url: `${this.baseUrl}/pages/auth-design`,
        source: 'confluence',
        content: '# Auth Architecture\n\nWe use JWT-based authentication with refresh token rotation.\n\n## Provider Flow\n1. User initiates login\n2. Provider validates credentials\n3. System issues JWT + refresh token\n4. Client stores tokens securely\n\n## Security Considerations\n- Tokens expire in 15 minutes\n- Refresh tokens rotate on use\n- Failed attempts trigger rate limiting',
        relevanceScore: 0.95,
      },
      {
        title: 'API Design Standards',
        url: `${this.baseUrl}/pages/api-standards`,
        source: 'confluence',
        content: '# API Design Standards\n\n## Authentication\nAll endpoints must use Bearer token auth.\n\n## Error Handling\nUse RFC 7807 problem details format.\n\n## Versioning\nURI-based versioning: /v1/resource',
        relevanceScore: 0.7,
      },
    ];
  }

  async getDocument(id: string, _ctx: AdapterContext): Promise<DocumentContext> {
    return {
      title: `Document ${id}`,
      url: `${this.baseUrl}/pages/${id}`,
      source: 'confluence',
      content: `# Document ${id}\n\nContent for document ${id}`,
      relevanceScore: 1.0,
    };
  }
}
