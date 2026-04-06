# 🔩 Pinions

### AI-Native Story-to-PR Platform

> **From Story to PR, with context and control.**

Pinions is an open-source, AI-native SDLC orchestration platform that converts work items (Jira stories, bugs, features) into validated, reviewable pull requests with full context assembly, intelligent planning, sandboxed execution, and evidence-rich PR composition.

---

## 🎯 Vision

A platform where a developer can point to a story, issue, bug, or feature request and the system can:
- **Assemble context** from across enterprise systems
- **Propose a plan** with clear steps and risk assessment
- **Execute scoped changes** in isolated runtimes
- **Run validation** and capture evidence
- **Produce a review-ready PR** with traceable evidence

## ✨ Key Features

- 🎫 **Story-First Workflow** — Start from Jira or equivalent work items
- 🔍 **Smart Context Assembly** — Pull minimum sufficient context, not whole repos
- 📋 **Intelligent Planning** — Decompose tasks with risk assessment
- ⚡ **Sandboxed Execution** — Run changes in isolated environments
- 🧪 **Validation-First** — Lint, test, build, security checks before PR
- 🚀 **Evidence-Rich PRs** — Every PR includes what changed, why, and what was tested
- 🛡️ **Governed Autonomy** — 5 autonomy modes from advisory to managed
- 🔌 **Open Integration** — Pluggable adapters for any SDLC tool
- 🌐 **Multi-Repo Aware** — Reason across service boundaries

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Experience Layer                        │
│              Web UI  ·  CLI  ·  IDE  ·  API                │
├─────────────────────────────────────────────────────────────┤
│                   Orchestration Layer                        │
│        Workflow Engine  ·  Planner  ·  Task Graph           │
├─────────────────────────────────────────────────────────────┤
│                Context & Knowledge Layer                     │
│     Connectors  ·  Codebase Map  ·  Service Graph          │
├─────────────────────────────────────────────────────────────┤
│                    Execution Layer                           │
│          Sandbox Workers  ·  Agent Specialists              │
├─────────────────────────────────────────────────────────────┤
│                   Validation Layer                           │
│        Lint  ·  Test  ·  Build  ·  Security  ·  Contract   │
├─────────────────────────────────────────────────────────────┤
│              Policy & Security Layer                         │
│         Auth  ·  Audit  ·  Secrets  ·  Governance          │
├─────────────────────────────────────────────────────────────┤
│              Telemetry & Evaluation Layer                    │
│        Metrics  ·  Traces  ·  Evals  ·  Benchmarks         │
└─────────────────────────────────────────────────────────────┘
```

## 📁 Repository Structure

```
pinions/
├── apps/
│   ├── web/            # React + Vite web dashboard
│   ├── cli/            # Command-line interface
│   └── worker/         # Background execution engine
├── services/
│   ├── orchestrator/   # Workflow engine & task coordinator
│   ├── context/        # Context assembly & knowledge management
│   ├── planner/        # Task decomposition & plan generation
│   ├── validator/      # Validation orchestration
│   ├── pr-composer/    # PR generation with evidence
│   ├── policy/         # Governance & access control
│   └── telemetry/      # Metrics & evaluation framework
├── adapters/
│   ├── jira/           # Jira Cloud integration
│   ├── confluence/     # Confluence documentation
│   ├── github/         # GitHub source control & PRs
│   ├── artifactory/    # Build artifacts (stub)
│   ├── sonarqube/      # Code quality (stub)
│   ├── datadog/        # Observability (stub)
│   └── postman/        # API testing (stub)
├── packages/
│   ├── task-model/     # Core data types & interfaces
│   ├── adapter-sdk/    # Adapter development kit
│   ├── repo-map/       # Repository structure analysis
│   ├── graph/          # Service dependency graph
│   └── prompts/        # Versioned prompt templates
├── docs/               # Architecture & API documentation
└── examples/           # Example configurations
```

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start the web dashboard
npm run dev

# Or use the CLI
npm run cli -- run PROJ-200
npm run cli -- status
npm run cli -- adapters
```

## 🔄 Story-to-PR Pipeline

```
Step 1: Select Work Item  →  User picks a Jira story
Step 2: Normalize Intent  →  Extract criteria, docs, deps
Step 3: Assemble Context  →  Gather docs, code, APIs, tests
Step 4: Draft Plan        →  Propose changes with risk assessment
Step 5: Human Checkpoint  →  User approves or narrows scope
Step 6: Execute Changes   →  Code/test updates in sandbox
Step 7: Validate          →  Run lint, build, tests, security
Step 8: Compose PR        →  Branch, commits, evidence, reviewers
Step 9: Review Refinement →  Respond to reviewer feedback
```

## 🛡️ Autonomy Modes

| Mode | Name | Description |
|------|------|-------------|
| 0 | Advisory | Read-only — plan and suggestions only |
| 1 | Drafting | Generate patches locally, no writeback |
| 2 | Controlled | Create branches, commit, run validation |
| 3 | PR Automation | Open PRs after passing policy gates |
| 4 | Managed | Auto-process low-risk work with review rules |

## 🔌 Adapter Framework

Adapters follow a declarative contract:

```typescript
interface AdapterManifest {
  id: string;
  name: string;
  system: string;
  capabilities: AdapterCapability[];
  authMethods: ('oauth2' | 'api_key' | 'token')[];
  failureSemantics: 'retry' | 'fail' | 'skip';
}
```

### Connected Adapters
- ✅ **Jira** — Story intake, field parsing, labels
- ✅ **Confluence** — Documentation retrieval
- ✅ **GitHub** — Repos, PRs, code search

### Stub Adapters (ready to implement)
- 🟡 Artifactory, SonarQube, Datadog, Postman

## 📊 Design Principles

1. **Open by architecture** — Extensible, model-agnostic, tool-agnostic
2. **Human review is non-negotiable** — AI proposes, humans approve
3. **Enterprise-safe by default** — Auth, secrets, policy, audit
4. **Evidence over confidence** — Every PR includes what changed and why
5. **Composable, not monolithic** — Each layer is independently replaceable
6. **Minimize context bloat** — Pull only relevant context
7. **Bounded autonomy** — Configurable by risk, environment, and policy

## 📈 Metrics Tracked

- Task throughput & cycle time
- Validation pass rate
- PR acceptance rate (minimal human edits)
- Reviewer satisfaction
- Agent tool-call success/failure
- Context retrieval precision

## 🗺️ Roadmap

- **Phase 0** ✅ Foundations — model, services, adapters, UI
- **Phase 1** 🔄 Story-to-PR MVP — Jira + Confluence + GitHub end-to-end
- **Phase 2** Enterprise expansion — Artifactory, SonarQube, Datadog, Harness
- **Phase 3** Multi-repo & migration factory
- **Phase 4** Managed autonomy with policy templates

## 📄 License

MIT

---

*Built with ❤️ by the Pinions team. AI-native, open-source, enterprise-ready.*
