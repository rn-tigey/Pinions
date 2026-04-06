// Pinions — Datadog Adapter (Stub)
import type { AdapterManifest } from '@pinions/task-model';
import { BaseAdapter, type AdapterContext } from '@pinions/adapter-sdk';

export class DatadogAdapter extends BaseAdapter {
  readonly manifest: AdapterManifest = {
    id: 'datadog', name: 'Datadog', version: '0.1.0', system: 'datadog',
    description: 'Observability and monitoring integration (stub)',
    authMethods: ['api_key'], capabilities: [
      { name: 'get_service_health', type: 'read', description: 'Get service health metrics' },
      { name: 'get_alerts', type: 'read', description: 'Get recent alerts' },
      { name: 'get_incidents', type: 'read', description: 'Get recent incidents' },
    ],
    failureSemantics: 'skip', policyTags: ['observability'],
  };
  async initialize(): Promise<void> {}
  async healthCheck() { return { healthy: false, message: 'Stub — not yet implemented' }; }
  async shutdown(): Promise<void> {}
  protected async doExecute(_c: string, _i: Record<string, unknown>, _x: AdapterContext) {
    throw new Error('Datadog adapter not yet implemented');
  }
}
