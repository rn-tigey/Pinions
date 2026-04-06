// ============================================================================
// Pinions Telemetry — Metrics, Evaluation & Observability
// ============================================================================

import type { TelemetryEvent, EvalResult, RunMetrics, TaskId, RunId } from '@pinions/task-model';

export interface MetricsSummary {
  period: string;
  tasksThroughput: number;
  avgTimeToFirstPlan: number;
  avgTimeToPR: number;
  validationPassRate: number;
  prAcceptanceRate: number;
  revertRate: number;
  avgHumanEditDelta: number;
  toolCallSuccess: number;
  toolCallFailure: number;
  avgRetryCount: number;
  avgContextSize: number;
}

export class TelemetryService {
  private events: TelemetryEvent[] = [];
  private evalResults: EvalResult[] = [];
  private runMetrics: Map<RunId, RunMetrics> = new Map();

  recordEvent(event: TelemetryEvent): void {
    this.events.push(event);
  }

  recordEvalResult(result: EvalResult): void {
    this.evalResults.push(result);
  }

  recordRunMetrics(runId: RunId, metrics: RunMetrics): void {
    this.runMetrics.set(runId, metrics);
  }

  getEvents(filter?: { taskId?: TaskId; type?: string; since?: string }): TelemetryEvent[] {
    let filtered = [...this.events];
    if (filter?.taskId) filtered = filtered.filter(e => e.taskId === filter.taskId);
    if (filter?.type) filtered = filtered.filter(e => e.type === filter.type);
    if (filter?.since) {
      const since = new Date(filter.since).getTime();
      filtered = filtered.filter(e => new Date(e.timestamp).getTime() >= since);
    }
    return filtered;
  }

  getRunMetrics(runId: RunId): RunMetrics | undefined {
    return this.runMetrics.get(runId);
  }

  getEvalResults(taskId?: TaskId): EvalResult[] {
    if (taskId) return this.evalResults.filter(e => e.taskId === taskId);
    return [...this.evalResults];
  }

  computeMetricsSummary(periodDays: number = 30): MetricsSummary {
    const since = new Date(Date.now() - periodDays * 86400000);
    const recentMetrics = Array.from(this.runMetrics.values());
    const recentEvals = this.evalResults.filter(e => new Date(e.evaluatedAt) >= since);

    const avgOf = (arr: number[]) => arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

    return {
      period: `${periodDays} days`,
      tasksThroughput: recentMetrics.length,
      avgTimeToFirstPlan: avgOf(recentMetrics.map(m => m.planningMs)),
      avgTimeToPR: avgOf(recentMetrics.map(m => m.totalDurationMs)),
      validationPassRate: avgOf(recentEvals.map(e => e.validationPass ? 1 : 0)),
      prAcceptanceRate: avgOf(recentEvals.filter(e => e.reviewerAcceptance !== undefined).map(e => e.reviewerAcceptance ? 1 : 0)),
      revertRate: 0, // Would need production data
      avgHumanEditDelta: avgOf(recentEvals.filter(e => e.humanEditDelta !== undefined).map(e => e.humanEditDelta!)),
      toolCallSuccess: recentMetrics.reduce((sum, m) => sum + m.totalToolCalls, 0),
      toolCallFailure: recentMetrics.reduce((sum, m) => sum + m.totalRetries, 0),
      avgRetryCount: avgOf(recentMetrics.map(m => m.totalRetries)),
      avgContextSize: avgOf(recentMetrics.map(m => m.contextTokensUsed)),
    };
  }

  /** Export all telemetry data for analysis */
  exportData(): TelemetryExport {
    return {
      events: [...this.events],
      evalResults: [...this.evalResults],
      runMetrics: Object.fromEntries(this.runMetrics),
      exportedAt: new Date().toISOString(),
    };
  }
}

export interface TelemetryExport {
  events: TelemetryEvent[];
  evalResults: EvalResult[];
  runMetrics: Record<string, RunMetrics>;
  exportedAt: string;
}

// ─── Evaluation Framework ───────────────────────────────────────────────────

export interface GoldenTask {
  id: string;
  workItem: Record<string, unknown>;
  expectedPlan: Record<string, unknown>;
  expectedFiles: string[];
  expectedTests: string[];
  acceptanceCriteria: string[];
}

export class EvaluationFramework {
  private goldenTasks: GoldenTask[] = [];

  addGoldenTask(task: GoldenTask): void {
    this.goldenTasks.push(task);
  }

  getGoldenTasks(): GoldenTask[] {
    return [...this.goldenTasks];
  }

  async evaluateRun(
    runId: RunId,
    taskId: TaskId,
    actualFiles: string[],
    actualTests: string[],
    validationPassed: boolean,
    goldenTaskId?: string
  ): Promise<EvalResult> {
    const golden = goldenTaskId ? this.goldenTasks.find(g => g.id === goldenTaskId) : undefined;

    let correctness = 0.5; // baseline
    if (golden) {
      const fileOverlap = actualFiles.filter(f => golden.expectedFiles.includes(f)).length;
      correctness = golden.expectedFiles.length > 0 ? fileOverlap / golden.expectedFiles.length : 0.5;
    }

    return {
      taskId,
      runId,
      correctness,
      codeQuality: 0.8, // Would use static analysis in production
      validationPass: validationPassed,
      safetyScore: 0.95,
      policyAdherence: true,
      notes: golden ? ['Evaluated against golden task'] : ['No golden task available for comparison'],
      evaluatedAt: new Date().toISOString(),
    };
  }
}
