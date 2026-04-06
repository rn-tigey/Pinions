# Pinions Examples

## Example: Story-to-PR Workflow

### 1. Create a Task from a Jira Story

```typescript
import { Orchestrator } from '@pinions/orchestrator';
import { JiraAdapter } from '@pinions/adapter-jira';
import { AdapterRegistry } from '@pinions/adapter-sdk';

// Initialize
const orchestrator = new Orchestrator({ defaultAutonomyMode: 2 });
const registry = new AdapterRegistry();
const jira = new JiraAdapter();
await jira.initialize({ baseUrl: 'https://your-org.atlassian.net' });
registry.register(jira);

// Fetch and normalize work item
const ctx = { auth: { type: 'token', credentials: { token: 'xxx' } }, tenantId: 'default', requestId: '1', timeout: 30000 };
const workItem = await jira.getWorkItem('PROJ-200', ctx);

// Create task
const task = await orchestrator.createTask(workItem, 'dev@example.com', 'default');
console.log(`Task created: ${task.id}`);
```

### 2. Assemble Context

```typescript
import { ContextAssembler } from '@pinions/context-service';

const assembler = new ContextAssembler(registry, { maxTokenBudget: 32000 });
const contextBundle = await assembler.assembleContext(
  task.id,
  workItem,
  ['authentication', 'oauth', 'jwt'],
  ctx
);

await orchestrator.saveContextBundle(contextBundle);
console.log(`Context assembled: ${contextBundle.sources.length} sources, ~${contextBundle.totalTokenEstimate} tokens`);
```

### 3. Generate Plan

```typescript
import { PlanGenerator } from '@pinions/planner';

const planner = new PlanGenerator();
const plan = planner.generatePlan(task.id, workItem, contextBundle);

await orchestrator.savePlan(plan);
console.log(`Plan: ${plan.steps.length} steps, risk: ${plan.riskAssessment.overallRisk}`);
```

### 4. Run Validation

```typescript
import { ValidationRunner } from '@pinions/validator';

const validator = new ValidationRunner();
const results = await validator.runValidation(run.id, {
  checks: plan.validationPlan.checks,
  workspacePath: '/tmp/sandbox',
  timeout: 300000,
});

const summary = validator.summarizeResults(results);
console.log(`Validation: ${summary.overall} (${summary.passed}/${summary.total} passed)`);
```

### 5. Compose PR

```typescript
import { PRComposer } from '@pinions/pr-composer';

const composer = new PRComposer();
const prPackage = composer.composePR(task.id, workItem, plan, run, results, summary);

await orchestrator.savePRPackage(prPackage);
console.log(`PR draft: ${prPackage.title}`);
console.log(`Branch: ${prPackage.branch}`);
```

## Example: CLI Usage

```bash
# Full pipeline
pinions run PROJ-200 --mode 2

# Plan only (advisory mode)
pinions plan PROJ-200 --mode 0

# Check status
pinions status

# View adapters
pinions adapters

# Run validation
pinions validate run-abc123

# Compose PR
pinions pr run-abc123
```

## Example: Custom Adapter

```typescript
import { BaseAdapter, AdapterContext } from '@pinions/adapter-sdk';
import { AdapterManifest } from '@pinions/task-model';

class MyCustomAdapter extends BaseAdapter {
  readonly manifest: AdapterManifest = {
    id: 'my-system',
    name: 'My Internal System',
    version: '1.0.0',
    system: 'custom',
    description: 'Integration with internal tooling',
    authMethods: ['api_key'],
    capabilities: [
      { name: 'get_data', type: 'read', description: 'Fetch data' },
    ],
    failureSemantics: 'retry',
    policyTags: ['custom'],
  };

  async initialize(config) { /* setup */ }
  async healthCheck() { return { healthy: true, message: 'OK' }; }
  async shutdown() { /* cleanup */ }

  protected async doExecute(capability, input, ctx) {
    // Implement your logic here
    return { data: 'result' };
  }
}
```

## Example: Policy Configuration

```typescript
import { PolicyEngine, createDefaultPolicies } from '@pinions/policy-engine';

const engine = new PolicyEngine();
const defaults = createDefaultPolicies('my-tenant');
defaults.forEach(p => engine.addPolicy(p));

// Evaluate an action
const result = engine.evaluate({
  tenantId: 'my-tenant',
  action: 'open_pr',
  resource: 'pull_request',
  autonomyMode: 2,
  riskLevel: 'medium',
  actor: 'dev@example.com',
  metadata: {},
});

console.log(result.decision); // 'require_approval'
console.log(result.reasons);  // ['Approval required by policy "PR Governance": ...']
```
