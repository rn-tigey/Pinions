// Pinions — Postman Adapter (Stub)
import type { AdapterManifest } from '@pinions/task-model';
import { BaseAdapter, type AdapterContext } from '@pinions/adapter-sdk';

export class PostmanAdapter extends BaseAdapter {
  readonly manifest: AdapterManifest = {
    id: 'postman', name: 'Postman', version: '0.1.0', system: 'postman',
    description: 'API testing integration (stub)',
    authMethods: ['api_key'], capabilities: [
      { name: 'get_collections', type: 'read', description: 'List API test collections' },
      { name: 'run_collection', type: 'execute', description: 'Run an API test collection' },
    ],
    failureSemantics: 'skip', policyTags: ['testing', 'api'],
  };
  async initialize(): Promise<void> {}
  async healthCheck() { return { healthy: false, message: 'Stub — not yet implemented' }; }
  async shutdown(): Promise<void> {}
  protected async doExecute(_c: string, _i: Record<string, unknown>, _x: AdapterContext) {
    throw new Error('Postman adapter not yet implemented');
  }
}
