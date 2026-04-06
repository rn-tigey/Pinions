// Pinions — SonarQube Adapter (Stub)
import type { AdapterManifest } from '@pinions/task-model';
import { BaseAdapter, type AdapterContext } from '@pinions/adapter-sdk';

export class SonarQubeAdapter extends BaseAdapter {
  readonly manifest: AdapterManifest = {
    id: 'sonarqube', name: 'SonarQube', version: '0.1.0', system: 'sonarqube',
    description: 'Code quality analysis integration (stub)',
    authMethods: ['token'], capabilities: [
      { name: 'get_quality_gate', type: 'read', description: 'Get quality gate status' },
      { name: 'get_issues', type: 'read', description: 'Get code quality issues' },
    ],
    failureSemantics: 'skip', policyTags: ['quality'],
  };
  async initialize(): Promise<void> {}
  async healthCheck() { return { healthy: false, message: 'Stub — not yet implemented' }; }
  async shutdown(): Promise<void> {}
  protected async doExecute(_c: string, _i: Record<string, unknown>, _x: AdapterContext) {
    throw new Error('SonarQube adapter not yet implemented');
  }
}
