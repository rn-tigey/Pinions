// ============================================================================
// Pinions Orchestrator — Workflow Engine & Task Coordinator
// ============================================================================

import type {
  Task,
  TaskId,
  RunId,
  TaskStatus,
  WorkItem,
  Plan,
  Run,
  ContextBundle,
  PRPackage,
  AutonomyMode,
  RiskLevel,
  AuditEntry,
  TelemetryEvent,
} from '@pinions/task-model';

// ─── Event System ───────────────────────────────────────────────────────────

export type EventType =
  | 'task:created'
  | 'task:status_changed'
  | 'context:assembled'
  | 'plan:generated'
  | 'plan:approved'
  | 'run:started'
  | 'run:step_completed'
  | 'run:completed'
  | 'validation:completed'
  | 'pr:composed'
  | 'error';

export interface OrchestratorEvent {
  type: EventType;
  taskId: TaskId;
  runId?: RunId;
  timestamp: string;
  data: Record<string, unknown>;
}

export type EventHandler = (event: OrchestratorEvent) => void | Promise<void>;

// ─── Orchestrator Configuration ─────────────────────────────────────────────

export interface OrchestratorConfig {
  defaultAutonomyMode: AutonomyMode;
  maxRetries: number;
  stepTimeoutMs: number;
  maxConcurrentRuns: number;
  enableTelemetry: boolean;
}

const DEFAULT_CONFIG: OrchestratorConfig = {
  defaultAutonomyMode: 1, // Drafting
  maxRetries: 3,
  stepTimeoutMs: 300000, // 5 min
  maxConcurrentRuns: 5,
  enableTelemetry: true,
};

// ─── In-Memory Store ────────────────────────────────────────────────────────

class TaskStore {
  private tasks = new Map<TaskId, Task>();
  private plans = new Map<string, Plan>();
  private runs = new Map<RunId, Run>();
  private contextBundles = new Map<string, ContextBundle>();
  private prPackages = new Map<string, PRPackage>();
  private auditLog: AuditEntry[] = [];
  private telemetryEvents: TelemetryEvent[] = [];

  // Tasks
  saveTask(task: Task): void { this.tasks.set(task.id, { ...task }); }
  getTask(id: TaskId): Task | undefined { return this.tasks.get(id); }
  listTasks(filter?: Partial<Pick<Task, 'status' | 'tenantId'>>): Task[] {
    let tasks = Array.from(this.tasks.values());
    if (filter?.status) tasks = tasks.filter(t => t.status === filter.status);
    if (filter?.tenantId) tasks = tasks.filter(t => t.tenantId === filter.tenantId);
    return tasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Plans
  savePlan(plan: Plan): void { this.plans.set(plan.id, { ...plan }); }
  getPlan(id: string): Plan | undefined { return this.plans.get(id); }
  getPlanByTask(taskId: TaskId): Plan | undefined {
    return Array.from(this.plans.values()).find(p => p.taskId === taskId);
  }

  // Runs
  saveRun(run: Run): void { this.runs.set(run.id, { ...run }); }
  getRun(id: RunId): Run | undefined { return this.runs.get(id); }
  getRunByTask(taskId: TaskId): Run | undefined {
    return Array.from(this.runs.values()).find(r => r.taskId === taskId);
  }

  // Context Bundles
  saveContextBundle(bundle: ContextBundle): void { this.contextBundles.set(bundle.id, { ...bundle }); }
  getContextBundle(id: string): ContextBundle | undefined { return this.contextBundles.get(id); }

  // PR Packages
  savePRPackage(pkg: PRPackage): void { this.prPackages.set(pkg.id, { ...pkg }); }
  getPRPackage(id: string): PRPackage | undefined { return this.prPackages.get(id); }
  getPRPackageByTask(taskId: TaskId): PRPackage | undefined {
    return Array.from(this.prPackages.values()).find(p => p.taskId === taskId);
  }

  // Audit
  addAuditEntry(entry: AuditEntry): void { this.auditLog.push(entry); }
  getAuditLog(resourceId?: string): AuditEntry[] {
    if (resourceId) return this.auditLog.filter(e => e.resourceId === resourceId);
    return [...this.auditLog];
  }

  // Telemetry
  addTelemetryEvent(event: TelemetryEvent): void { this.telemetryEvents.push(event); }
  getTelemetryEvents(taskId?: TaskId): TelemetryEvent[] {
    if (taskId) return this.telemetryEvents.filter(e => e.taskId === taskId);
    return [...this.telemetryEvents];
  }

  // Stats
  getStats(): DashboardStats {
    const tasks = Array.from(this.tasks.values());
    return {
      totalTasks: tasks.length,
      byStatus: this.countBy(tasks, 'status'),
      byRisk: this.countBy(tasks, 'riskLevel'),
      recentTasks: tasks.slice(0, 10),
      activeRuns: Array.from(this.runs.values()).filter(r => r.status === 'running').length,
      completedToday: tasks.filter(t =>
        t.completedAt && new Date(t.completedAt).toDateString() === new Date().toDateString()
      ).length,
    };
  }

  private countBy<T>(items: T[], key: keyof T): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const item of items) {
      const val = String(item[key]);
      counts[val] = (counts[val] || 0) + 1;
    }
    return counts;
  }
}

export interface DashboardStats {
  totalTasks: number;
  byStatus: Record<string, number>;
  byRisk: Record<string, number>;
  recentTasks: Task[];
  activeRuns: number;
  completedToday: number;
}

// ─── Orchestrator ───────────────────────────────────────────────────────────

export class Orchestrator {
  private config: OrchestratorConfig;
  private store: TaskStore;
  private eventHandlers = new Map<EventType, EventHandler[]>();

  constructor(config: Partial<OrchestratorConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.store = new TaskStore();
  }

  // ── Event System ───────────────────────────────────────────────────────

  on(event: EventType, handler: EventHandler): void {
    const handlers = this.eventHandlers.get(event) || [];
    handlers.push(handler);
    this.eventHandlers.set(event, handlers);
  }

  private async emit(event: OrchestratorEvent): Promise<void> {
    const handlers = this.eventHandlers.get(event.type) || [];
    for (const handler of handlers) {
      await handler(event);
    }
    if (this.config.enableTelemetry) {
      this.store.addTelemetryEvent({
        id: crypto.randomUUID(),
        taskId: event.taskId,
        runId: event.runId,
        type: 'metric',
        data: event.data,
        timestamp: event.timestamp,
      });
    }
  }

  // ── Task Management ────────────────────────────────────────────────────

  async createTask(workItem: WorkItem, createdBy: string, tenantId: string): Promise<Task> {
    const task: Task = {
      id: crypto.randomUUID(),
      tenantId,
      workItem,
      status: 'created' as TaskStatus,
      autonomyMode: this.config.defaultAutonomyMode,
      riskLevel: 'medium' as RiskLevel,
      assignedRepos: [],
      createdBy: createdBy,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: workItem.labels,
    };

    this.store.saveTask(task);
    this.audit('task_created', 'system', 'task', task.id, { workItemId: workItem.id });
    await this.emit({
      type: 'task:created',
      taskId: task.id,
      timestamp: new Date().toISOString(),
      data: { workItemTitle: workItem.title },
    });

    return task;
  }

  async updateTaskStatus(taskId: TaskId, status: TaskStatus): Promise<void> {
    const task = this.store.getTask(taskId);
    if (!task) throw new Error(`Task ${taskId} not found`);

    const previousStatus = task.status;
    task.status = status;
    task.updatedAt = new Date().toISOString();
    if (status === 'completed' || status === 'failed' || status === 'cancelled') {
      task.completedAt = new Date().toISOString();
    }
    this.store.saveTask(task);

    this.audit('status_changed', 'system', 'task', taskId, { from: previousStatus, to: status });
    await this.emit({
      type: 'task:status_changed',
      taskId,
      timestamp: new Date().toISOString(),
      data: { from: previousStatus, to: status },
    });
  }

  getTask(taskId: TaskId): Task | undefined {
    return this.store.getTask(taskId);
  }

  listTasks(filter?: Partial<Pick<Task, 'status' | 'tenantId'>>): Task[] {
    return this.store.listTasks(filter);
  }

  // ── Context ────────────────────────────────────────────────────────────

  async saveContextBundle(bundle: ContextBundle): Promise<void> {
    this.store.saveContextBundle(bundle);
    const task = this.store.getTask(bundle.taskId);
    if (task) {
      task.contextBundleId = bundle.id;
      this.store.saveTask(task);
    }
    await this.emit({
      type: 'context:assembled',
      taskId: bundle.taskId,
      timestamp: new Date().toISOString(),
      data: { sources: bundle.sources.length, tokenEstimate: bundle.totalTokenEstimate },
    });
  }

  getContextBundle(id: string): ContextBundle | undefined {
    return this.store.getContextBundle(id);
  }

  // ── Planning ───────────────────────────────────────────────────────────

  async savePlan(plan: Plan): Promise<void> {
    this.store.savePlan(plan);
    const task = this.store.getTask(plan.taskId);
    if (task) {
      task.planId = plan.id;
      this.store.saveTask(task);
    }
    await this.emit({
      type: 'plan:generated',
      taskId: plan.taskId,
      timestamp: new Date().toISOString(),
      data: { steps: plan.steps.length, risk: plan.riskAssessment.overallRisk },
    });
  }

  getPlan(id: string): Plan | undefined {
    return this.store.getPlan(id);
  }

  getPlanByTask(taskId: TaskId): Plan | undefined {
    return this.store.getPlanByTask(taskId);
  }

  async approvePlan(planId: string, approvedBy: string): Promise<void> {
    const plan = this.store.getPlan(planId);
    if (!plan) throw new Error(`Plan ${planId} not found`);

    plan.status = 'approved';
    plan.approvedAt = new Date().toISOString();
    plan.approvedBy = approvedBy;
    this.store.savePlan(plan);

    this.audit('plan_approved', approvedBy, 'plan', planId, {});
    await this.emit({
      type: 'plan:approved',
      taskId: plan.taskId,
      timestamp: new Date().toISOString(),
      data: { approvedBy },
    });
  }

  // ── Execution ──────────────────────────────────────────────────────────

  async saveRun(run: Run): Promise<void> {
    this.store.saveRun(run);
    const task = this.store.getTask(run.taskId);
    if (task) {
      task.runId = run.id;
      this.store.saveTask(task);
    }
  }

  getRun(id: RunId): Run | undefined {
    return this.store.getRun(id);
  }

  getRunByTask(taskId: TaskId): Run | undefined {
    return this.store.getRunByTask(taskId);
  }

  // ── PR ─────────────────────────────────────────────────────────────────

  async savePRPackage(pkg: PRPackage): Promise<void> {
    this.store.savePRPackage(pkg);
    const task = this.store.getTask(pkg.taskId);
    if (task) {
      task.prPackageId = pkg.id;
      this.store.saveTask(task);
    }
    await this.emit({
      type: 'pr:composed',
      taskId: pkg.taskId,
      timestamp: new Date().toISOString(),
      data: { title: pkg.title, branch: pkg.branch },
    });
  }

  getPRPackage(id: string): PRPackage | undefined {
    return this.store.getPRPackage(id);
  }

  getPRPackageByTask(taskId: TaskId): PRPackage | undefined {
    return this.store.getPRPackageByTask(taskId);
  }

  // ── Dashboard & Stats ──────────────────────────────────────────────────

  getStats(): DashboardStats {
    return this.store.getStats();
  }

  getAuditLog(resourceId?: string): AuditEntry[] {
    return this.store.getAuditLog(resourceId);
  }

  getTelemetryEvents(taskId?: TaskId): TelemetryEvent[] {
    return this.store.getTelemetryEvents(taskId);
  }

  // ── Audit Helper ───────────────────────────────────────────────────────

  private audit(
    action: string,
    actorId: string,
    resourceType: string,
    resourceId: string,
    details: Record<string, unknown>
  ): void {
    this.store.addAuditEntry({
      timestamp: new Date().toISOString(),
      action,
      actor: actorId === 'system' ? 'system' : 'user',
      actorId,
      details,
      resourceType,
      resourceId,
    });
  }
}

// ─── Workflow Templates ─────────────────────────────────────────────────────

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  applicableTo: string[];
}

export interface WorkflowStep {
  name: string;
  service: 'context' | 'planner' | 'executor' | 'validator' | 'pr-composer';
  requiredInputs: string[];
  producesOutputs: string[];
  requiresApproval: boolean;
  retryable: boolean;
  maxRetries: number;
}

export const STORY_TO_PR_WORKFLOW: WorkflowTemplate = {
  id: 'story-to-pr-v1',
  name: 'Story to PR',
  description: 'Complete workflow from Jira story to reviewable PR',
  steps: [
    {
      name: 'Analyze Work Item',
      service: 'context',
      requiredInputs: ['workItem'],
      producesOutputs: ['analysis'],
      requiresApproval: false,
      retryable: true,
      maxRetries: 2,
    },
    {
      name: 'Assemble Context',
      service: 'context',
      requiredInputs: ['analysis', 'workItem'],
      producesOutputs: ['contextBundle'],
      requiresApproval: false,
      retryable: true,
      maxRetries: 2,
    },
    {
      name: 'Generate Plan',
      service: 'planner',
      requiredInputs: ['analysis', 'contextBundle'],
      producesOutputs: ['plan'],
      requiresApproval: true,
      retryable: true,
      maxRetries: 1,
    },
    {
      name: 'Execute Changes',
      service: 'executor',
      requiredInputs: ['plan', 'contextBundle'],
      producesOutputs: ['executionResult'],
      requiresApproval: false,
      retryable: true,
      maxRetries: 3,
    },
    {
      name: 'Run Validation',
      service: 'validator',
      requiredInputs: ['executionResult'],
      producesOutputs: ['validationResult'],
      requiresApproval: false,
      retryable: true,
      maxRetries: 2,
    },
    {
      name: 'Compose PR',
      service: 'pr-composer',
      requiredInputs: ['executionResult', 'validationResult', 'workItem'],
      producesOutputs: ['prPackage'],
      requiresApproval: true,
      retryable: true,
      maxRetries: 1,
    },
  ],
  applicableTo: ['story', 'feature', 'improvement'],
};

export const BUG_FIX_WORKFLOW: WorkflowTemplate = {
  id: 'bug-fix-v1',
  name: 'Bug to Fix',
  description: 'Workflow for bug triage, fix, and PR',
  steps: [
    {
      name: 'Analyze Bug Report',
      service: 'context',
      requiredInputs: ['workItem'],
      producesOutputs: ['analysis'],
      requiresApproval: false,
      retryable: true,
      maxRetries: 2,
    },
    {
      name: 'Gather Diagnostic Context',
      service: 'context',
      requiredInputs: ['analysis', 'workItem'],
      producesOutputs: ['contextBundle'],
      requiresApproval: false,
      retryable: true,
      maxRetries: 2,
    },
    {
      name: 'Identify Root Cause & Plan Fix',
      service: 'planner',
      requiredInputs: ['analysis', 'contextBundle'],
      producesOutputs: ['plan'],
      requiresApproval: true,
      retryable: true,
      maxRetries: 1,
    },
    {
      name: 'Apply Fix',
      service: 'executor',
      requiredInputs: ['plan', 'contextBundle'],
      producesOutputs: ['executionResult'],
      requiresApproval: false,
      retryable: true,
      maxRetries: 3,
    },
    {
      name: 'Validate Fix',
      service: 'validator',
      requiredInputs: ['executionResult'],
      producesOutputs: ['validationResult'],
      requiresApproval: false,
      retryable: true,
      maxRetries: 2,
    },
    {
      name: 'Compose Fix PR',
      service: 'pr-composer',
      requiredInputs: ['executionResult', 'validationResult', 'workItem'],
      producesOutputs: ['prPackage'],
      requiresApproval: true,
      retryable: true,
      maxRetries: 1,
    },
  ],
  applicableTo: ['bug', 'defect', 'incident'],
};
