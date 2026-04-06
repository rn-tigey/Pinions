// ============================================================================
// Pinions Adapter SDK — Base Classes and Contracts
// ============================================================================

import type {
  AdapterManifest,
  AdapterCapability,
  WorkItem,
  DocumentContext,
  RepoReference,
  PRPackage,
  ValidationResult,
  AuditEntry,
} from '@pinions/task-model';

// ─── Auth Configuration ─────────────────────────────────────────────────────

export interface AuthConfig {
  type: 'oauth2' | 'api_key' | 'basic' | 'service_account' | 'token';
  credentials: Record<string, string>;
  scopes?: string[];
  expiresAt?: string;
}

// ─── Adapter Context ────────────────────────────────────────────────────────

export interface AdapterContext {
  auth: AuthConfig;
  tenantId: string;
  teamId?: string;
  requestId: string;
  timeout: number;
}

// ─── Base Adapter Interface ─────────────────────────────────────────────────

export abstract class BaseAdapter {
  abstract readonly manifest: AdapterManifest;

  abstract initialize(config: Record<string, unknown>): Promise<void>;
  abstract healthCheck(): Promise<{ healthy: boolean; message: string }>;
  abstract shutdown(): Promise<void>;

  getCapabilities(): AdapterCapability[] {
    return this.manifest.capabilities;
  }

  hasCapability(name: string): boolean {
    return this.manifest.capabilities.some((c) => c.name === name);
  }

  async execute(
    capability: string,
    input: Record<string, unknown>,
    ctx: AdapterContext
  ): Promise<Record<string, unknown>> {
    if (!this.hasCapability(capability)) {
      throw new AdapterError(
        `Capability '${capability}' not supported by adapter '${this.manifest.name}'`,
        'CAPABILITY_NOT_FOUND'
      );
    }
    return this.doExecute(capability, input, ctx);
  }

  protected abstract doExecute(
    capability: string,
    input: Record<string, unknown>,
    ctx: AdapterContext
  ): Promise<Record<string, unknown>>;
}

// ─── Specialized Adapter Interfaces ─────────────────────────────────────────

export interface WorkItemAdapter {
  getWorkItem(id: string, ctx: AdapterContext): Promise<WorkItem>;
  searchWorkItems(query: string, ctx: AdapterContext): Promise<WorkItem[]>;
  updateWorkItem(id: string, updates: Partial<WorkItem>, ctx: AdapterContext): Promise<void>;
  addComment(id: string, comment: string, ctx: AdapterContext): Promise<void>;
}

export interface DocumentAdapter {
  searchDocuments(query: string, ctx: AdapterContext): Promise<DocumentContext[]>;
  getDocument(id: string, ctx: AdapterContext): Promise<DocumentContext>;
}

export interface SourceControlAdapter {
  listRepos(ctx: AdapterContext): Promise<RepoReference[]>;
  getRepo(id: string, ctx: AdapterContext): Promise<RepoReference>;
  cloneRepo(id: string, targetPath: string, ctx: AdapterContext): Promise<string>;
  createBranch(repoId: string, branchName: string, baseBranch: string, ctx: AdapterContext): Promise<void>;
  commitAndPush(repoId: string, branch: string, message: string, files: FileChange[], ctx: AdapterContext): Promise<string>;
  createPR(repoId: string, pr: PRCreateRequest, ctx: AdapterContext): Promise<PRCreateResponse>;
  getFileContent(repoId: string, path: string, ref: string, ctx: AdapterContext): Promise<string>;
  searchCode(repoId: string, query: string, ctx: AdapterContext): Promise<CodeSearchResult[]>;
}

export interface CIAdapter {
  triggerPipeline(repoId: string, branch: string, ctx: AdapterContext): Promise<string>;
  getPipelineStatus(pipelineId: string, ctx: AdapterContext): Promise<PipelineStatus>;
}

export interface TestAdapter {
  getTestResults(suiteId: string, ctx: AdapterContext): Promise<ValidationResult>;
  listTestSuites(repoId: string, ctx: AdapterContext): Promise<TestSuiteRef[]>;
}

export interface ObservabilityAdapter {
  getServiceHealth(serviceName: string, ctx: AdapterContext): Promise<ServiceHealth>;
  getRecentAlerts(serviceName: string, ctx: AdapterContext): Promise<AlertRef[]>;
  getRecentIncidents(serviceName: string, ctx: AdapterContext): Promise<IncidentRef[]>;
}

export interface SecurityAdapter {
  scanCode(repoId: string, branch: string, ctx: AdapterContext): Promise<SecurityScanResult>;
  getFindings(repoId: string, ctx: AdapterContext): Promise<SecurityFinding[]>;
}

// ─── Supporting Types ───────────────────────────────────────────────────────

export interface FileChange {
  path: string;
  content: string;
  action: 'create' | 'modify' | 'delete';
}

export interface PRCreateRequest {
  title: string;
  description: string;
  sourceBranch: string;
  targetBranch: string;
  labels?: string[];
  reviewers?: string[];
  draft?: boolean;
}

export interface PRCreateResponse {
  number: number;
  url: string;
  htmlUrl: string;
}

export interface CodeSearchResult {
  file: string;
  line: number;
  content: string;
  score: number;
}

export interface PipelineStatus {
  id: string;
  status: 'queued' | 'running' | 'success' | 'failure' | 'cancelled';
  url: string;
  startedAt?: string;
  completedAt?: string;
}

export interface TestSuiteRef {
  id: string;
  name: string;
  path: string;
  type: string;
}

export interface ServiceHealth {
  status: 'healthy' | 'degraded' | 'down' | 'unknown';
  uptime: number;
  latencyP50: number;
  latencyP99: number;
  errorRate: number;
}

export interface AlertRef {
  id: string;
  name: string;
  severity: string;
  status: string;
  triggeredAt: string;
}

export interface IncidentRef {
  id: string;
  title: string;
  severity: string;
  status: string;
  url: string;
}

export interface SecurityScanResult {
  status: 'clean' | 'findings';
  findings: SecurityFinding[];
  scannedAt: string;
}

export interface SecurityFinding {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  description: string;
  file?: string;
  line?: number;
  cwe?: string;
  remediation?: string;
}

// ─── Adapter Registry ───────────────────────────────────────────────────────

export class AdapterRegistry {
  private adapters = new Map<string, BaseAdapter>();

  register(adapter: BaseAdapter): void {
    this.adapters.set(adapter.manifest.id, adapter);
  }

  unregister(id: string): void {
    this.adapters.delete(id);
  }

  get(id: string): BaseAdapter | undefined {
    return this.adapters.get(id);
  }

  getBySystem(system: string): BaseAdapter[] {
    return Array.from(this.adapters.values()).filter(
      (a) => a.manifest.system === system
    );
  }

  getByCapability(capability: string): BaseAdapter[] {
    return Array.from(this.adapters.values()).filter((a) =>
      a.hasCapability(capability)
    );
  }

  listAll(): AdapterManifest[] {
    return Array.from(this.adapters.values()).map((a) => a.manifest);
  }

  async healthCheckAll(): Promise<Map<string, { healthy: boolean; message: string }>> {
    const results = new Map<string, { healthy: boolean; message: string }>();
    for (const [id, adapter] of this.adapters) {
      try {
        results.set(id, await adapter.healthCheck());
      } catch (err) {
        results.set(id, { healthy: false, message: String(err) });
      }
    }
    return results;
  }
}

// ─── Adapter Error ──────────────────────────────────────────────────────────

export class AdapterError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly adapterId?: string,
    public readonly retryable: boolean = false
  ) {
    super(message);
    this.name = 'AdapterError';
  }
}

// ─── Adapter Factory ────────────────────────────────────────────────────────

export type AdapterFactory = (config: Record<string, unknown>) => BaseAdapter;

export class AdapterFactoryRegistry {
  private factories = new Map<string, AdapterFactory>();

  registerFactory(system: string, factory: AdapterFactory): void {
    this.factories.set(system, factory);
  }

  create(system: string, config: Record<string, unknown>): BaseAdapter {
    const factory = this.factories.get(system);
    if (!factory) {
      throw new AdapterError(
        `No factory registered for system '${system}'`,
        'FACTORY_NOT_FOUND'
      );
    }
    return factory(config);
  }

  listSystems(): string[] {
    return Array.from(this.factories.keys());
  }
}
