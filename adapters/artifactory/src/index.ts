// Pinions — Artifactory Adapter (Stub)
// Planned: Build dependency lookup, package metadata, version compatibility
import type { AdapterManifest } from '@pinions/task-model';
import { BaseAdapter, type AdapterContext } from '@pinions/adapter-sdk';

export class ArtifactoryAdapter extends BaseAdapter {
  readonly manifest: AdapterManifest = {
    id: 'artifactory', name: 'JFrog Artifactory', version: '0.1.0', system: 'artifactory',
    description: 'Artifact repository integration (stub)',
    authMethods: ['api_key', 'token'],
    capabilities: [
      { name: 'search_artifacts', type: 'read', description: 'Search for build artifacts' },
      { name: 'get_package_info', type: 'read', description: 'Get package version metadata' },
    ],
    failureSemantics: 'skip', policyTags: ['artifacts'],
  };
  async initialize(): Promise<void> {}
  async healthCheck() { return { healthy: false, message: 'Stub — not yet implemented' }; }
  async shutdown(): Promise<void> {}
  protected async doExecute(_cap: string, _input: Record<string, unknown>, _ctx: AdapterContext) {
    throw new Error('Artifactory adapter not yet implemented');
  }
}
