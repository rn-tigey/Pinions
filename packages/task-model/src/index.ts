// ============================================================================
// Pinions Task Model — Core Data Types
// AI-Native Story-to-PR Platform
// ============================================================================

// ─── Identifiers ────────────────────────────────────────────────────────────

export type TaskId = string;
export type RunId = string;
export type PlanId = string;
export type StepId = string;
export type AdapterId = string;
export type RepoId = string;
export type UserId = string;
export type TeamId = string;
export type TenantId = string;

// ─── Autonomy Modes ────────────────────────────────────────────────────────

export enum AutonomyMode {
  /** Read-only. Produces plan and suggested changes only. */
  Advisory = 0,
  /** Can generate code patches and tests locally, but no writeback. */
  Drafting = 1,
  /** Can create branches, commit changes, and run validation. */
  ControlledExecution = 2,
  /** Can open PRs automatically after passing policy gates. */
  PRAutomation = 3,
  /** Can process low-risk classes of work automatically. */
  ManagedRemediation = 4,
}

// ─── Task Status ────────────────────────────────────────────────────────────

export enum TaskStatus {
  Created = 'created',
  ContextAssembly = 'context_assembly',
  Planning = 'planning',
  AwaitingApproval = 'awaiting_approval',
  Executing = 'executing',
  Validating = 'validating',
  ComposingPR = 'composing_pr',
  ReviewLoop = 'review_loop',
  Completed = 'completed',
  Failed = 'failed',
  Cancelled = 'cancelled',
}

// ─── Risk Level ─────────────────────────────────────────────────────────────

export enum RiskLevel {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
  Critical = 'critical',
}

// ─── Work Item Source ───────────────────────────────────────────────────────

export interface WorkItemSource {
  system: 'jira' | 'github_issues' | 'linear' | 'azure_devops' | 'custom';
  externalId: string;
  url?: string;
  rawPayload?: Record<string, unknown>;
}

// ─── Work Item (normalized from any source) ─────────────────────────────────

export interface WorkItem {
  id: string;
  source: WorkItemSource;
  title: string;
  description: string;
  acceptanceCriteria: string[];
  labels: string[];
  priority: 'critical' | 'high' | 'medium' | 'low';
  assignee?: string;
  reporter?: string;
  linkedDocs: LinkedDocument[];
  dependencies: string[];
  relatedTickets: string[];
  owners: string[];
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface LinkedDocument {
  title: string;
  url: string;
  source: string;
  type: 'design' | 'architecture' | 'runbook' | 'adr' | 'api_spec' | 'test_plan' | 'other';
}

// ─── Task (internal representation) ─────────────────────────────────────────

export interface Task {
  id: TaskId;
  tenantId: TenantId;
  teamId?: TeamId;
  workItem: WorkItem;
  status: TaskStatus;
  autonomyMode: AutonomyMode;
  riskLevel: RiskLevel;
  assignedRepos: RepoReference[];
  contextBundleId?: string;
  planId?: PlanId;
  runId?: RunId;
  prPackageId?: string;
  createdBy: UserId;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  tags: string[];
}

// ─── Repository Reference ───────────────────────────────────────────────────

export interface RepoReference {
  id: RepoId;
  name: string;
  fullName: string;
  url: string;
  defaultBranch: string;
  role: 'primary' | 'secondary' | 'dependency';
  language?: string;
  framework?: string;
  ownership?: RepoOwnership;
}

export interface RepoOwnership {
  team: string;
  codeOwners: string[];
  reviewers: string[];
}

// ─── Context Bundle ─────────────────────────────────────────────────────────

export interface ContextBundle {
  id: string;
  taskId: TaskId;
  assembledAt: string;
  sources: ContextSource[];
  codeContext: CodeContext[];
  documents: DocumentContext[];
  apiContracts: APIContract[];
  testContext: TestContext[];
  operationalContext: OperationalContext[];
  totalTokenEstimate: number;
}

export interface ContextSource {
  adapterId: AdapterId;
  system: string;
  retrievedAt: string;
  itemCount: number;
  tokenEstimate: number;
}

export interface CodeContext {
  repoId: RepoId;
  repoMap?: RepoMap;
  relevantFiles: FileContext[];
  relatedPRs: PRReference[];
  recentChanges: ChangelogEntry[];
}

export interface RepoMap {
  structure: string;
  modules: ModuleInfo[];
  dependencies: DependencyInfo[];
  entryPoints: string[];
}

export interface ModuleInfo {
  path: string;
  type: 'source' | 'test' | 'config' | 'doc' | 'build' | 'other';
  language?: string;
  description?: string;
  exports?: string[];
}

export interface DependencyInfo {
  name: string;
  version: string;
  type: 'runtime' | 'dev' | 'peer' | 'optional';
  source: 'npm' | 'maven' | 'pip' | 'go' | 'other';
}

export interface FileContext {
  path: string;
  content?: string;
  summary?: string;
  relevanceScore: number;
  reason: string;
}

export interface PRReference {
  number: number;
  title: string;
  url: string;
  state: 'open' | 'closed' | 'merged';
  author: string;
  mergedAt?: string;
}

export interface ChangelogEntry {
  message: string;
  author: string;
  date: string;
  filesChanged: string[];
}

export interface DocumentContext {
  title: string;
  url: string;
  source: string;
  content: string;
  relevanceScore: number;
}

export interface APIContract {
  name: string;
  version: string;
  type: 'openapi' | 'graphql' | 'grpc' | 'asyncapi' | 'other';
  url?: string;
  summary: string;
  endpoints?: APIEndpoint[];
}

export interface APIEndpoint {
  method: string;
  path: string;
  summary: string;
  requestSchema?: string;
  responseSchema?: string;
}

export interface TestContext {
  repoId: RepoId;
  testSuites: TestSuiteInfo[];
  coveragePercent?: number;
  recentFailures: TestFailure[];
}

export interface TestSuiteInfo {
  name: string;
  path: string;
  type: 'unit' | 'integration' | 'e2e' | 'contract' | 'smoke';
  testCount: number;
  lastRunStatus: 'pass' | 'fail' | 'skip' | 'unknown';
}

export interface TestFailure {
  testName: string;
  suitePath: string;
  error: string;
  failedAt: string;
}

export interface OperationalContext {
  service: string;
  recentIncidents: IncidentInfo[];
  alerts: AlertInfo[];
  healthStatus: 'healthy' | 'degraded' | 'down' | 'unknown';
}

export interface IncidentInfo {
  id: string;
  title: string;
  severity: string;
  status: string;
  url: string;
  createdAt: string;
}

export interface AlertInfo {
  name: string;
  status: 'firing' | 'resolved';
  severity: string;
  message: string;
  triggeredAt: string;
}

// ─── Plan ───────────────────────────────────────────────────────────────────

export interface Plan {
  id: PlanId;
  taskId: TaskId;
  version: number;
  status: 'draft' | 'approved' | 'executing' | 'completed' | 'failed';
  summary: string;
  impactedRepos: RepoImpact[];
  steps: PlanStep[];
  assumptions: Assumption[];
  openQuestions: string[];
  riskAssessment: RiskAssessment;
  estimatedEffort: string;
  validationPlan: ValidationPlan;
  createdAt: string;
  approvedAt?: string;
  approvedBy?: UserId;
}

export interface RepoImpact {
  repoId: RepoId;
  repoName: string;
  impactedFiles: string[];
  impactedModules: string[];
  changeType: 'modify' | 'add' | 'delete' | 'refactor';
  description: string;
}

export interface PlanStep {
  id: StepId;
  order: number;
  type: 'code_edit' | 'test_create' | 'test_update' | 'config_change' | 'doc_update' | 'validation' | 'human_review';
  description: string;
  repoId?: RepoId;
  targetFiles?: string[];
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'skipped';
  dependencies: StepId[];
  requiresApproval: boolean;
  output?: StepOutput;
}

export interface StepOutput {
  filesModified: string[];
  filesCreated: string[];
  filesDeleted: string[];
  commandsRun: CommandRecord[];
  logs: string[];
  artifacts: string[];
}

export interface CommandRecord {
  command: string;
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs: number;
}

export interface Assumption {
  description: string;
  confidence: 'high' | 'medium' | 'low';
  source?: string;
  risk: string;
}

export interface RiskAssessment {
  overallRisk: RiskLevel;
  factors: RiskFactor[];
  mitigations: string[];
}

export interface RiskFactor {
  category: 'breaking_change' | 'data_migration' | 'security' | 'performance' | 'compatibility' | 'coverage' | 'complexity';
  description: string;
  severity: RiskLevel;
}

export interface ValidationPlan {
  checks: ValidationCheck[];
  requiredPassRate: number;
}

export interface ValidationCheck {
  type: 'lint' | 'build' | 'unit_test' | 'integration_test' | 'contract_test' | 'security_scan' | 'dependency_check' | 'schema_check';
  required: boolean;
  command?: string;
  description: string;
}

// ─── Run (execution record) ────────────────────────────────────────────────

export interface Run {
  id: RunId;
  taskId: TaskId;
  planId: PlanId;
  status: 'queued' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';
  startedAt: string;
  completedAt?: string;
  sandboxId?: string;
  stepResults: StepResult[];
  validationResults: ValidationResult[];
  artifacts: RunArtifact[];
  metrics: RunMetrics;
  auditLog: AuditEntry[];
}

export interface StepResult {
  stepId: StepId;
  status: 'success' | 'failure' | 'skipped' | 'timeout';
  startedAt: string;
  completedAt: string;
  output: StepOutput;
  error?: string;
  retryCount: number;
}

// ─── Validation Result ──────────────────────────────────────────────────────

export interface ValidationResult {
  id: string;
  runId: RunId;
  type: 'lint' | 'build' | 'unit_test' | 'integration_test' | 'contract_test' | 'security_scan' | 'dependency_check' | 'schema_check';
  status: 'pass' | 'fail' | 'warning' | 'error' | 'skipped';
  summary: string;
  details: ValidationDetail[];
  artifacts: string[];
  durationMs: number;
  executedAt: string;
}

export interface ValidationDetail {
  name: string;
  status: 'pass' | 'fail' | 'warning' | 'skip';
  message?: string;
  file?: string;
  line?: number;
  severity?: 'error' | 'warning' | 'info';
}

// ─── PR Package ─────────────────────────────────────────────────────────────

export interface PRPackage {
  id: string;
  taskId: TaskId;
  runId: RunId;
  repoId: RepoId;
  branch: string;
  baseBranch: string;
  title: string;
  description: string;
  linkedStory: WorkItemSource;
  changeSummary: ChangeSummary;
  testEvidence: TestEvidence;
  assumptions: Assumption[];
  knownRisks: string[];
  rollbackNotes: string;
  suggestedReviewers: string[];
  labels: string[];
  status: 'draft' | 'ready' | 'opened' | 'review' | 'merged' | 'closed';
  prUrl?: string;
  prNumber?: number;
  createdAt: string;
}

export interface ChangeSummary {
  filesModified: number;
  filesCreated: number;
  filesDeleted: number;
  linesAdded: number;
  linesRemoved: number;
  impactedModules: string[];
  changeDescription: string;
}

export interface TestEvidence {
  totalTests: number;
  passed: number;
  failed: number;
  skipped: number;
  coverageDelta?: number;
  validationSummary: string;
  artifacts: string[];
}

// ─── Run Metrics ────────────────────────────────────────────────────────────

export interface RunMetrics {
  totalDurationMs: number;
  contextAssemblyMs: number;
  planningMs: number;
  executionMs: number;
  validationMs: number;
  prCompositionMs: number;
  totalToolCalls: number;
  totalRetries: number;
  contextTokensUsed: number;
  modelTokensUsed: number;
}

// ─── Run Artifact ───────────────────────────────────────────────────────────

export interface RunArtifact {
  name: string;
  type: 'diff' | 'log' | 'test_report' | 'coverage' | 'security_report' | 'build_output' | 'other';
  path: string;
  sizeBytes: number;
  createdAt: string;
}

// ─── Audit ──────────────────────────────────────────────────────────────────

export interface AuditEntry {
  timestamp: string;
  action: string;
  actor: 'system' | 'agent' | 'user';
  actorId?: string;
  details: Record<string, unknown>;
  resourceType: string;
  resourceId: string;
}

// ─── Policy ─────────────────────────────────────────────────────────────────

export interface Policy {
  id: string;
  name: string;
  tenantId: TenantId;
  teamId?: TeamId;
  repoPattern?: string;
  rules: PolicyRule[];
  autonomyMode: AutonomyMode;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PolicyRule {
  action: 'allow' | 'deny' | 'require_approval';
  resource: string;
  conditions: PolicyCondition[];
  description: string;
}

export interface PolicyCondition {
  field: string;
  operator: 'eq' | 'neq' | 'in' | 'not_in' | 'gt' | 'lt' | 'contains' | 'matches';
  value: string | number | string[];
}

// ─── Adapter Contract ───────────────────────────────────────────────────────

export interface AdapterManifest {
  id: AdapterId;
  name: string;
  version: string;
  system: string;
  description: string;
  authMethods: ('oauth2' | 'api_key' | 'basic' | 'service_account' | 'token')[];
  capabilities: AdapterCapability[];
  rateLimits?: RateLimit;
  failureSemantics: 'retry' | 'fail' | 'skip';
  policyTags: string[];
}

export interface AdapterCapability {
  name: string;
  type: 'read' | 'write' | 'execute';
  description: string;
  inputSchema?: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;
}

export interface RateLimit {
  requestsPerMinute: number;
  requestsPerHour?: number;
  burstSize?: number;
}

// ─── Telemetry ──────────────────────────────────────────────────────────────

export interface TelemetryEvent {
  id: string;
  taskId?: TaskId;
  runId?: RunId;
  type: 'task_created' | 'plan_generated' | 'step_executed' | 'validation_run' | 'pr_created' | 'error' | 'metric';
  data: Record<string, unknown>;
  timestamp: string;
}

export interface EvalResult {
  taskId: TaskId;
  runId: RunId;
  correctness: number;
  codeQuality: number;
  validationPass: boolean;
  reviewerAcceptance?: boolean;
  safetyScore: number;
  policyAdherence: boolean;
  humanEditDelta?: number;
  notes: string[];
  evaluatedAt: string;
}

// ─── Service Graph ──────────────────────────────────────────────────────────

export interface ServiceNode {
  id: string;
  name: string;
  repoId: RepoId;
  type: 'service' | 'library' | 'frontend' | 'worker' | 'gateway' | 'database';
  team: string;
  language: string;
  endpoints: string[];
}

export interface ServiceEdge {
  from: string;
  to: string;
  type: 'api_call' | 'event' | 'library_dep' | 'data_flow' | 'deployment_dep';
  protocol?: string;
}

export interface ServiceGraph {
  nodes: ServiceNode[];
  edges: ServiceEdge[];
  lastUpdated: string;
}
