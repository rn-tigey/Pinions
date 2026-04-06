// ============================================================================
// Pinions Planner — Task Decomposition & Plan Generation
// ============================================================================

import type {
  Plan,
  PlanStep,
  TaskId,
  WorkItem,
  ContextBundle,
  RiskLevel,
  RiskAssessment,
  Assumption,
  RepoImpact,
  ValidationPlan,
  ValidationCheck,
} from '@pinions/task-model';

// ─── Planner Options ────────────────────────────────────────────────────────

export interface PlannerOptions {
  maxSteps: number;
  defaultValidationChecks: ValidationCheck[];
  requireApprovalForHighRisk: boolean;
}

const DEFAULT_PLANNER_OPTIONS: PlannerOptions = {
  maxSteps: 20,
  defaultValidationChecks: [
    { type: 'lint', required: true, description: 'Run linter checks' },
    { type: 'build', required: true, description: 'Verify project builds' },
    { type: 'unit_test', required: true, description: 'Run unit tests' },
    { type: 'security_scan', required: false, description: 'Run security scan' },
  ],
  requireApprovalForHighRisk: true,
};

// ─── Plan Generator ─────────────────────────────────────────────────────────

export class PlanGenerator {
  private options: PlannerOptions;

  constructor(options: Partial<PlannerOptions> = {}) {
    this.options = { ...DEFAULT_PLANNER_OPTIONS, ...options };
  }

  /**
   * Generate a plan from a work item and context bundle.
   * In production, this would invoke an LLM with the planner prompt.
   * For MVP, we generate a structured template plan.
   */
  generatePlan(
    taskId: TaskId,
    workItem: WorkItem,
    context: ContextBundle
  ): Plan {
    const riskLevel = this.assessRiskLevel(workItem, context);
    const impactedRepos = this.identifyImpactedRepos(context);
    const steps = this.decomposeSteps(workItem, context, impactedRepos);
    const assumptions = this.identifyAssumptions(workItem, context);

    const plan: Plan = {
      id: crypto.randomUUID(),
      taskId,
      version: 1,
      status: 'draft',
      summary: `Implementation plan for: ${workItem.title}`,
      impactedRepos,
      steps,
      assumptions,
      openQuestions: this.identifyOpenQuestions(workItem, context),
      riskAssessment: this.buildRiskAssessment(riskLevel, workItem, context),
      estimatedEffort: this.estimateEffort(steps),
      validationPlan: this.buildValidationPlan(impactedRepos),
      createdAt: new Date().toISOString(),
    };

    return plan;
  }

  private assessRiskLevel(workItem: WorkItem, context: ContextBundle): RiskLevel {
    let riskScore = 0;

    // Factor: description complexity
    if (workItem.description.length > 1000) riskScore += 2;
    else if (workItem.description.length > 500) riskScore += 1;

    // Factor: number of repos involved
    if (context.codeContext.length > 3) riskScore += 3;
    else if (context.codeContext.length > 1) riskScore += 1;

    // Factor: priority
    if (workItem.priority === 'critical') riskScore += 2;
    else if (workItem.priority === 'high') riskScore += 1;

    // Factor: dependencies
    riskScore += Math.min(workItem.dependencies.length, 3);

    // Factor: acceptance criteria complexity
    riskScore += Math.min(Math.floor(workItem.acceptanceCriteria.length / 3), 3);

    if (riskScore >= 8) return 'critical';
    if (riskScore >= 5) return 'high';
    if (riskScore >= 3) return 'medium';
    return 'low';
  }

  private identifyImpactedRepos(context: ContextBundle): RepoImpact[] {
    return context.codeContext.map((cc) => ({
      repoId: cc.repoId,
      repoName: cc.repoId,
      impactedFiles: cc.relevantFiles.map((f) => f.path),
      impactedModules: [],
      changeType: 'modify' as const,
      description: `Changes needed in ${cc.relevantFiles.length} files`,
    }));
  }

  private decomposeSteps(
    workItem: WorkItem,
    context: ContextBundle,
    impactedRepos: RepoImpact[]
  ): PlanStep[] {
    const steps: PlanStep[] = [];
    let order = 1;

    // Step 1: Analyze and understand
    steps.push({
      id: crypto.randomUUID(),
      order: order++,
      type: 'code_edit',
      description: `Analyze codebase structure and identify exact change locations for: ${workItem.title}`,
      status: 'pending',
      dependencies: [],
      requiresApproval: false,
    });

    // Steps per impacted repo
    for (const repo of impactedRepos) {
      // Code edit step
      steps.push({
        id: crypto.randomUUID(),
        order: order++,
        type: 'code_edit',
        description: `Implement required changes in ${repo.repoName}`,
        repoId: repo.repoId,
        targetFiles: repo.impactedFiles,
        status: 'pending',
        dependencies: [steps[0].id],
        requiresApproval: false,
      });

      // Test creation step
      steps.push({
        id: crypto.randomUUID(),
        order: order++,
        type: 'test_create',
        description: `Create/update tests for changes in ${repo.repoName}`,
        repoId: repo.repoId,
        status: 'pending',
        dependencies: [steps[steps.length - 1].id],
        requiresApproval: false,
      });
    }

    // Validation step
    steps.push({
      id: crypto.randomUUID(),
      order: order++,
      type: 'validation',
      description: 'Run all validation checks (lint, build, tests, security)',
      status: 'pending',
      dependencies: steps.filter((s) => s.type === 'test_create').map((s) => s.id),
      requiresApproval: false,
    });

    // Doc update if needed
    if (workItem.acceptanceCriteria.some((ac) => ac.toLowerCase().includes('document'))) {
      steps.push({
        id: crypto.randomUUID(),
        order: order++,
        type: 'doc_update',
        description: 'Update relevant documentation',
        status: 'pending',
        dependencies: [steps[steps.length - 1].id],
        requiresApproval: false,
      });
    }

    // Human review
    steps.push({
      id: crypto.randomUUID(),
      order: order++,
      type: 'human_review',
      description: 'Review changes and approve for PR creation',
      status: 'pending',
      dependencies: [steps[steps.length - 1].id],
      requiresApproval: true,
    });

    return steps.slice(0, this.options.maxSteps);
  }

  private identifyAssumptions(workItem: WorkItem, context: ContextBundle): Assumption[] {
    const assumptions: Assumption[] = [];

    if (context.documents.length === 0) {
      assumptions.push({
        description: 'No linked documentation found — implementation based on story description only',
        confidence: 'medium',
        risk: 'Requirements may be misinterpreted without supporting documentation',
      });
    }

    if (context.testContext.length === 0) {
      assumptions.push({
        description: 'No existing test context found — new tests will follow standard patterns',
        confidence: 'medium',
        risk: 'Test patterns may not match team conventions',
      });
    }

    if (workItem.dependencies.length > 0) {
      assumptions.push({
        description: `Dependencies listed (${workItem.dependencies.join(', ')}) are assumed to be resolved`,
        confidence: 'low',
        risk: 'Blocked dependencies could prevent successful execution',
      });
    }

    assumptions.push({
      description: 'Current main/master branch is stable and all CI passes',
      confidence: 'high',
      risk: 'Unstable base could cause validation failures unrelated to changes',
    });

    return assumptions;
  }

  private identifyOpenQuestions(workItem: WorkItem, context: ContextBundle): string[] {
    const questions: string[] = [];

    if (workItem.acceptanceCriteria.length === 0) {
      questions.push('No explicit acceptance criteria provided. What defines "done" for this story?');
    }

    if (context.codeContext.length === 0) {
      questions.push('No code repositories identified. Which repo(s) should be modified?');
    }

    if (context.apiContracts.length > 0) {
      questions.push('API contracts found — should backward compatibility be strictly maintained?');
    }

    return questions;
  }

  private buildRiskAssessment(riskLevel: RiskLevel, workItem: WorkItem, context: ContextBundle): RiskAssessment {
    const factors = [];

    if (context.codeContext.length > 1) {
      factors.push({
        category: 'complexity' as const,
        description: `Changes span ${context.codeContext.length} repositories`,
        severity: 'medium' as RiskLevel,
      });
    }

    if (workItem.priority === 'critical' || workItem.priority === 'high') {
      factors.push({
        category: 'breaking_change' as const,
        description: 'High-priority item may have broad impact',
        severity: 'medium' as RiskLevel,
      });
    }

    return {
      overallRisk: riskLevel,
      factors,
      mitigations: [
        'Run comprehensive test suite before PR',
        'Include rollback instructions in PR',
        'Request review from code owners',
      ],
    };
  }

  private buildValidationPlan(impactedRepos: RepoImpact[]): ValidationPlan {
    return {
      checks: [...this.options.defaultValidationChecks],
      requiredPassRate: 1.0,
    };
  }

  private estimateEffort(steps: PlanStep[]): string {
    const codeSteps = steps.filter((s) => s.type === 'code_edit').length;
    const testSteps = steps.filter((s) => s.type === 'test_create').length;

    if (codeSteps + testSteps <= 2) return '~30 minutes';
    if (codeSteps + testSteps <= 5) return '~1-2 hours';
    if (codeSteps + testSteps <= 10) return '~half day';
    return '~1+ day';
  }
}
