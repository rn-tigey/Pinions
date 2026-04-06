// ============================================================================
// Pinions Policy Engine — Governance & Access Control
// ============================================================================

import type { Policy, PolicyRule, PolicyCondition, AutonomyMode, TenantId, TeamId } from '@pinions/task-model';

export type PolicyDecision = 'allow' | 'deny' | 'require_approval';

export interface PolicyEvaluationResult {
  decision: PolicyDecision;
  matchedRules: PolicyRule[];
  reasons: string[];
  requiredApprovers?: string[];
}

export interface PolicyEvaluationContext {
  tenantId: TenantId;
  teamId?: TeamId;
  repoId?: string;
  action: string;
  resource: string;
  autonomyMode: AutonomyMode;
  riskLevel: string;
  actor: string;
  metadata: Record<string, unknown>;
}

export class PolicyEngine {
  private policies: Policy[] = [];

  addPolicy(policy: Policy): void {
    this.policies.push(policy);
  }

  removePolicy(policyId: string): void {
    this.policies = this.policies.filter(p => p.id !== policyId);
  }

  getPolicy(policyId: string): Policy | undefined {
    return this.policies.find(p => p.id === policyId);
  }

  listPolicies(tenantId?: TenantId): Policy[] {
    if (tenantId) return this.policies.filter(p => p.tenantId === tenantId);
    return [...this.policies];
  }

  evaluate(ctx: PolicyEvaluationContext): PolicyEvaluationResult {
    const applicablePolicies = this.findApplicablePolicies(ctx);
    const matchedRules: PolicyRule[] = [];
    const reasons: string[] = [];
    let decision: PolicyDecision = 'allow';

    for (const policy of applicablePolicies) {
      if (!policy.enabled) continue;

      for (const rule of policy.rules) {
        if (this.matchesRule(rule, ctx)) {
          matchedRules.push(rule);

          if (rule.action === 'deny') {
            decision = 'deny';
            reasons.push(`Denied by policy "${policy.name}": ${rule.description}`);
          } else if (rule.action === 'require_approval' && decision !== 'deny') {
            decision = 'require_approval';
            reasons.push(`Approval required by policy "${policy.name}": ${rule.description}`);
          }
        }
      }
    }

    // Default autonomy-based rules
    if (decision === 'allow') {
      const autoDecision = this.applyAutonomyRules(ctx);
      if (autoDecision !== 'allow') {
        decision = autoDecision;
        reasons.push(`Autonomy mode ${ctx.autonomyMode} restricts this action`);
      }
    }

    if (reasons.length === 0) {
      reasons.push('No restricting policies matched — action allowed by default');
    }

    return { decision, matchedRules, reasons };
  }

  private findApplicablePolicies(ctx: PolicyEvaluationContext): Policy[] {
    return this.policies.filter(p => {
      if (p.tenantId !== ctx.tenantId) return false;
      if (p.teamId && p.teamId !== ctx.teamId) return false;
      if (p.repoPattern && ctx.repoId) {
        const regex = new RegExp(p.repoPattern);
        if (!regex.test(ctx.repoId)) return false;
      }
      return true;
    });
  }

  private matchesRule(rule: PolicyRule, ctx: PolicyEvaluationContext): boolean {
    // Check resource match
    if (rule.resource !== '*' && rule.resource !== ctx.resource) return false;

    // Check all conditions
    return rule.conditions.every(cond => this.evaluateCondition(cond, ctx));
  }

  private evaluateCondition(cond: PolicyCondition, ctx: PolicyEvaluationContext): boolean {
    const value = this.resolveField(cond.field, ctx);
    if (value === undefined) return false;

    switch (cond.operator) {
      case 'eq': return String(value) === String(cond.value);
      case 'neq': return String(value) !== String(cond.value);
      case 'in': return Array.isArray(cond.value) && cond.value.includes(String(value));
      case 'not_in': return Array.isArray(cond.value) && !cond.value.includes(String(value));
      case 'gt': return Number(value) > Number(cond.value);
      case 'lt': return Number(value) < Number(cond.value);
      case 'contains': return String(value).includes(String(cond.value));
      case 'matches': return new RegExp(String(cond.value)).test(String(value));
      default: return false;
    }
  }

  private resolveField(field: string, ctx: PolicyEvaluationContext): unknown {
    const fieldMap: Record<string, unknown> = {
      'action': ctx.action,
      'resource': ctx.resource,
      'autonomyMode': ctx.autonomyMode,
      'riskLevel': ctx.riskLevel,
      'actor': ctx.actor,
      'tenantId': ctx.tenantId,
      'teamId': ctx.teamId,
      'repoId': ctx.repoId,
    };
    return fieldMap[field] ?? ctx.metadata[field];
  }

  private applyAutonomyRules(ctx: PolicyEvaluationContext): PolicyDecision {
    const writeActions = ['create_branch', 'commit', 'push', 'open_pr', 'merge', 'deploy'];
    const isWriteAction = writeActions.includes(ctx.action);

    switch (ctx.autonomyMode) {
      case 0: // Advisory — read only
        return isWriteAction ? 'deny' : 'allow';
      case 1: // Drafting — local only, no writeback
        return isWriteAction ? 'deny' : 'allow';
      case 2: // Controlled — branches and validation OK
        if (['merge', 'deploy'].includes(ctx.action)) return 'require_approval';
        return 'allow';
      case 3: // PR Automation — can open PRs
        if (ctx.action === 'merge' || ctx.action === 'deploy') return 'require_approval';
        return 'allow';
      case 4: // Managed — low-risk auto
        if (ctx.riskLevel === 'critical' || ctx.riskLevel === 'high') return 'require_approval';
        return 'allow';
      default:
        return 'require_approval';
    }
  }
}

// ─── Default Policies ───────────────────────────────────────────────────────

export function createDefaultPolicies(tenantId: TenantId): Policy[] {
  return [
    {
      id: 'default-security',
      name: 'Security Baseline',
      tenantId,
      rules: [
        {
          action: 'deny',
          resource: 'secrets',
          conditions: [{ field: 'action', operator: 'eq', value: 'expose' }],
          description: 'Never expose secrets in logs or prompts',
        },
        {
          action: 'require_approval',
          resource: '*',
          conditions: [{ field: 'riskLevel', operator: 'in', value: ['critical', 'high'] }],
          description: 'High-risk actions require human approval',
        },
      ],
      autonomyMode: 2,
      enabled: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'default-pr',
      name: 'PR Governance',
      tenantId,
      rules: [
        {
          action: 'require_approval',
          resource: 'pull_request',
          conditions: [{ field: 'action', operator: 'eq', value: 'open_pr' }],
          description: 'PR creation requires user confirmation',
        },
      ],
      autonomyMode: 2,
      enabled: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}
