# AI-Native Story-to-PR Platform
## PRD + Vibe Coding and Engineering Prompt

## 1. Executive Summary

This document proposes an **AI-native, open, extensible platform** that reshapes software delivery from **story intake to reviewable pull request**.

The core idea is simple:

Today’s SDLC is fragmented across planning systems, documentation tools, source control, artifact systems, API registries, CI/CD pipelines, test platforms, security scanners, observability stacks, and infrastructure portals. Developers spend too much time **collecting context, navigating systems, translating requirements, wiring test/deploy steps, and manually proving readiness**.

The proposed platform acts as an **intelligent SDLC control plane** that can:

- understand a Jira story or equivalent work item
- gather the right context from linked systems
- reason over one or many codebases
- generate or modify code in a safe execution environment
- run validation steps
- prepare a complete, explainable PR
- surface assumptions, risks, test evidence, and required approvals

This is **not** intended to clone any one existing product. The product should instead combine the strongest ideas from agent frameworks, issue-to-PR systems, platform engineering tools, and open integration protocols into a **new open-source project** that is:

- **model-agnostic**
- **tool-agnostic**
- **enterprise-connectable**
- **multi-repo aware**
- **policy-governed**
- **human-review-first**
- **open-source friendly**

Working principle:

> Move the developer from “doing glue work across systems” to “supervising an AI-native engineering workflow with clear control points.”

---

## 2. Problem Statement

Modern SDLC work is split across too many systems:

- story and portfolio tools
- docs and design systems
- source control and artifact repositories
- API specifications and service contracts
- CI/CD pipelines and deployment systems
- testing frameworks and quality gates
- observability and runtime signals
- cloud and platform infrastructure controls

A developer or tech lead working on a story typically has to do all of the following manually:

1. Read the Jira story and infer what is actually needed.
2. Find related architecture docs, prior PRs, design notes, incidents, dashboards, test cases, and service ownership information.
3. Identify which repo or repos need changes.
4. Understand current implementation patterns and hidden coupling.
5. Make the change.
6. Run local checks, unit tests, contract tests, and sometimes integration tests.
7. Ensure API and deployment expectations are still valid.
8. Package the change into a PR with enough evidence for reviewers.
9. Chase additional feedback from security, platform, QA, or owners.

The result is lost time, inconsistent quality, poor traceability, and high cognitive overhead.

### Core friction

The real bottleneck is not “writing code.”

The bottleneck is **assembling trustworthy context and executing the right sequence across disconnected systems**.

---

## 3. Product Vision

Create an **AI-native orchestration layer for software delivery** that converts intent into validated engineering output.

### Vision statement

> A platform where a developer can point to a story, issue, bug, migration, or feature request and the system can assemble context, propose a plan, execute scoped changes, run validation, and produce a review-ready PR with traceable evidence.

### Product slogan

**From Story to PR, with context and control.**

---

## 4. Product Thesis

The winning product in this space will not be a chat box that writes code.

It will be a **system of systems** with five strengths:

1. **Context assembly**  
   Pull the minimum sufficient context from the right tools, at the right time.

2. **Multi-step execution**  
   Plan, edit, run, validate, revise, and package—not just suggest snippets.

3. **Enterprise integration**  
   Plug into planning, code, CI/CD, testing, observability, and security systems.

4. **Governed autonomy**  
   Operate in different autonomy modes with policy, approval, audit, and safety.

5. **Reusable architecture**  
   Open-source core, standardized adapters, clear extension model, and easy self-hosting.

---

## 5. Design Principles

1. **Open by architecture**  
   Core system should be open source and extensible.

2. **Do not hardwire to one model or one IDE**  
   The platform should support multiple models and interfaces.

3. **Use standards where possible**  
   Prefer open protocols and adapter contracts over bespoke integrations.

4. **Minimize context bloat**  
   Pull only relevant context; avoid stuffing entire repos blindly into prompts.

5. **Human review is non-negotiable**  
   The system can prepare and propose. Humans approve code, risk, and merge decisions.

6. **Enterprise-safe by default**  
   Auth, secrets, policy, tenancy, and auditability must be first-class.

7. **Multi-repo and dependency aware**  
   The system must reason across service boundaries and linked repositories.

8. **Evidence over confidence**  
   Every PR should include what changed, why, what was tested, what was assumed, and what remains uncertain.

9. **Composable, not monolithic**  
   Retrieval, planning, execution, testing, review, and packaging should be modular.

10. **Agentic, but bounded**  
    Autonomy must be explicitly configurable by risk level, environment, and team policy.

---

## 6. Goals

### Primary goals

- Convert a work item into a structured engineering plan.
- Gather context across SDLC systems automatically.
- Support repo-aware and multi-repo-aware change generation.
- Execute tests and validations in isolated runtimes.
- Produce review-ready PRs with rationale and evidence.
- Provide a generic integration framework so enterprises can plug in their own toolchain.
- Offer open-source foundations with reusable, well-tested building blocks.

### Secondary goals

- Reduce developer time spent on context gathering.
- Improve consistency of PR quality and test evidence.
- Standardize engineering workflows across teams.
- Enable platform teams to define policy-driven autonomy.
- Create a foundation for future autonomous migration and modernization workflows.

---

## 7. Non-Goals

- Fully autonomous production deployment without human governance.
- Replacing all CI/CD, testing, or source control systems.
- Becoming another general-purpose enterprise chatbot.
- Forcing one vendor model stack.
- Solving all of software engineering in V1.

---

## 8. Target Users

### Primary users

- Software engineers
- Tech leads
- Staff/principal engineers
- Platform engineering teams

### Secondary users

- Engineering managers
- QA / test automation teams
- Security engineering
- Developer productivity teams
- Architecture/governance teams

### Tertiary stakeholders

- PMs who want better story-to-delivery traceability
- Compliance/audit stakeholders who need clear evidence trails

---

## 9. High-Value Use Cases

### 9.1 Story-to-PR
A developer selects a Jira story. The platform gathers related requirements, finds impacted repos, proposes a change plan, executes the implementation, runs tests, and opens a PR.

### 9.2 Bug-to-fix
Given a bug ticket plus logs, alerts, and recent changes, the platform identifies the likely root cause area, proposes a fix, validates it, and prepares a PR.

### 9.3 Migration factory
Given a migration campaign—framework update, API version change, CI migration, library deprecation—the platform performs repetitive changes across many repos using shared playbooks.

### 9.4 Security remediation
Given a security finding or code scanning result, the platform proposes a fix, checks compatibility, validates tests, and opens a reviewable PR.

### 9.5 Contract/API change propagation
When API or schema changes occur, the platform identifies affected consumers, proposes the required code/test updates, and prepares coordinated PRs.

### 9.6 Test gap filling
Given a change request, the platform identifies weak coverage areas and generates targeted tests before or alongside code changes.

### 9.7 Operational hardening
Given production incidents or recurring alerts, the platform proposes code, dashboard, alert, or instrumentation updates with evidence.

---

## 10. Product Differentiation

This product should deliberately sit at the intersection of:

- **local/extensible agent frameworks**
- **issue-to-PR coding agents**
- **platform engineering orchestration**
- **open integration standards**
- **repo- and workflow-aware validation systems**

### What it should not be

- Not just an IDE assistant
- Not just a no-code app builder
- Not just a code patch bot
- Not just an MCP wrapper

### What it should be

- A **governed engineering execution layer** for the path from intent to code review

---

## 11. Product Concept

### Working concept

A central system called the **Engineering Orchestrator** coordinates specialized services:

- **Intake service**: work item ingestion and normalization
- **Context service**: retrieves docs, code, configs, ownership, incidents, APIs, test artifacts
- **Planner**: decomposes tasks into executable sub-steps
- **Execution agents**: perform code edits and system interactions in sandboxes
- **Validation service**: runs lint/test/build/security/contract workflows
- **PR composer**: creates description, evidence, linked artifacts, and reviewer hints
- **Policy engine**: controls allowed actions and approval gates
- **Telemetry/eval layer**: measures quality, success rate, and trust

---

## 12. Initial Tooling Context from Current SDLC

Based on the shared screenshot, the current SDLC landscape includes categories like:

### Planning & Tracking
- Jira
- Confluence
- Oboard
- ServiceNow SPM

### Source Control & Artifacts
- GitHub (EMU)
- Artifactory
- SCM-Rx

### API Management
- PPaaS
- Kong HQ

### CI/CD & Deployment
- Harness
- Altus
- Console
- ARMOR
- Control-M

### Code Quality & Security
- SonarQube
- GitHub Advanced Security

### Testing
- Adaptive Test Platform
- CFBT
- ICT
- Postman

### Observability & Monitoring
- Datadog
- CAL
- Grafana
- Iris

### Infrastructure
- GCP
- Genesis
- Cosmos.ai

This is useful because it shows the project must not assume a greenfield stack. It must support **heterogeneous enterprise toolchains**.

---

## 13. Product Requirements

## 13.1 Functional Requirements

### A. Story / Work Item Intake
- Ingest work items from Jira and equivalent systems.
- Parse title, description, acceptance criteria, labels, linked docs, owners, dependencies, and related tickets.
- Normalize the work item into an internal task model.
- Allow user edits before execution starts.

### B. Context Assembly
- Pull linked docs from documentation systems.
- Retrieve repo metadata, ownership, service boundaries, prior PRs, changelogs, and related issues.
- Retrieve relevant API definitions and schema contracts.
- Retrieve test definitions, prior failures, and quality gates.
- Retrieve operational data such as dashboards, recent incidents, and alerts where permitted.
- Build a concise context package instead of dumping everything into the model.

### C. Codebase Understanding
- Create structural summaries for repos.
- Maintain dependency and service relationship maps.
- Support cross-repo reasoning.
- Support monorepo and multi-repo modes.
- Detect likely files, modules, tests, services, and contracts impacted by the requested change.

### D. Planning
- Convert the work item into a plan with explicit steps.
- Mark assumptions, unknowns, and blocked dependencies.
- Estimate risk level.
- Identify where human approval is required.

### E. Execution
- Edit code in an isolated workspace.
- Read and update configuration and documentation.
- Generate tests.
- Run builds, linters, and test suites.
- Retry with bounded iteration if failures occur.
- Support orchestrated multi-step workflows.

### F. Validation
- Run lint, unit, component, integration, and API tests depending on repo policy.
- Run security and dependency checks.
- Run contract validation where relevant.
- Capture artifacts and summarize results.

### G. PR Creation
- Create branch and commit history.
- Draft PR title and description.
- Include linked story/ticket references.
- Include summary of changes, test results, assumptions, known risks, and rollback notes.
- Suggest reviewers based on ownership and impacted systems.

### H. Review Loop
- Accept reviewer feedback.
- Revise code and tests.
- Re-run required validation.
- Update PR commentary and evidence.

### I. Governance / Audit
- Log all actions taken.
- Track tools called, files changed, commands run, and tests executed.
- Support policy-based action control.
- Support tenant, team, and repo-level configuration.

---

## 13.2 Non-Functional Requirements

### Performance
- Context assembly should feel fast enough for interactive use.
- Background analysis and indexing may be asynchronous, but execution steps must remain observable.

### Reliability
- Must recover gracefully from tool failures or partial outages.
- Must preserve execution state.

### Security
- Secrets must never be exposed in prompts or logs.
- Fine-grained auth scopes required.
- Runtime isolation required for code execution.

### Explainability
- Every proposed action must have rationale.
- Every PR must have evidence.

### Extensibility
- New integrations should be easy to add with an SDK or adapter interface.

### Portability
- Must support local, self-hosted, and enterprise deployments.

### Observability
- Must expose metrics, traces, run history, error reasons, and evaluation outputs.

---

## 14. Core Product Architecture

## 14.1 Architecture Overview

The system should use a layered architecture:

1. **Experience Layer**
2. **Orchestration Layer**
3. **Context & Knowledge Layer**
4. **Execution Layer**
5. **Validation Layer**
6. **Policy & Security Layer**
7. **Telemetry & Evaluation Layer**

---

## 14.2 Experience Layer

Interfaces where users invoke the system:

- Web UI / developer portal
- IDE extension
- CLI
- Chat interface
- GitHub app / PR assistant
- Jira action button
- API / SDK

### Key experience principles
- Start from a story, issue, bug, or migration task
- Show plan before execution
- Make context visible and editable
- Make approvals explicit
- Make results portable

---

## 14.3 Orchestration Layer

This is the brain of the system.

### Responsibilities
- receives normalized task
- selects workflow template
- calls context retrievers
- invokes planning model(s)
- dispatches execution steps to agent workers
- manages retries and bounded loops
- enforces policy and approval gates
- hands off to PR composer

### Internal components
- Workflow engine
- Planner
- Task graph manager
- Session memory
- Run state store
- Human approval manager

---

## 14.4 Context & Knowledge Layer

This layer is where the real product advantage will live.

### Responsibilities
- fetch structured and unstructured context from connected systems
- construct a compact task-specific context bundle
- maintain codebase maps and service maps
- maintain ownership, dependency, and contract graph
- cache reusable summaries and embeddings where appropriate

### Recommended internal subcomponents

#### A. Connector framework
Adapters for Jira, Confluence, GitHub, Artifactory, API registries, CI/CD, testing, observability, and cloud tools.

#### B. Codebase mapper
Generates structural summaries, module graphs, ownership mappings, and dependency graphs.

#### C. Cross-repo dependency graph
Maps services, libraries, API consumers, and deployment relationships.

#### D. Knowledge index
Stores normalized metadata, selected docs, summaries, and relationship pointers.

#### E. Context packager
Builds the minimum sufficient input for a task execution step.

### Important rule
Do **not** send entire codebases blindly. Build targeted, progressive retrieval.

---

## 14.5 Execution Layer

This layer performs actual engineering work.

### Responsibilities
- create isolated workspaces
- clone repos
- edit files
- run commands
- generate tests
- collect artifacts

### Runtime model
- sandboxed containers or ephemeral worker VMs
- per-run secret injection with short-lived credentials
- file diff tracking
- command policy enforcement

### Agent model
Use specialized workers rather than one giant agent:

- Story analyst
- Context retriever
- Repo selector
- Change planner
- Code editor
- Test author
- Validator
- PR composer

This reduces prompt sprawl and helps control failure modes.

---

## 14.6 Validation Layer

Validation must be a first-class product capability, not a bolt-on afterthought.

### Validation capabilities
- linting
- unit tests
- component tests
- contract tests
- API tests
- security scanning
- dependency checks
- build verification
- schema compatibility checks
- smoke tests where available

### Output
Validation should produce:
- structured pass/fail results
- artifact links
- confidence summary
- unresolved risk list

---

## 14.7 Policy & Security Layer

This is mandatory for enterprise use.

### Policy dimensions
- which tools can be called
- which repos can be modified
- which environments can be touched
- whether PR opening is allowed
- what requires human approval
- what autonomy mode applies to a task class

### Required security features
- SSO/OAuth/service account support
- scoped tokens
- secret vault integration
- redaction in logs
- data residency controls where needed
- tenant separation
- audit logs

---

## 14.8 Telemetry & Evaluation Layer

### Product telemetry
- task throughput
- time to first plan
- time to PR
- validation pass rate
- reviewer acceptance rate
- revert rate
- human edit delta after agent proposal

### Agent telemetry
- tool-call success/failure
- retry count
- context size
- hallucination/error categories
- blocked dependency categories

### Evaluation framework
- golden tasks
- replayable benchmarks
- regression suite for prompt, retrieval, and planning quality
- scoring for correctness, relevance, safety, and efficiency

---

## 15. Integration Model

## 15.1 Integration Strategy

The product must support three connector modes:

### Mode A: Native adapters
Purpose-built integrations for critical systems.

### Mode B: MCP-compatible tool servers
Use open protocol-based tool connections where available.

### Mode C: Custom adapter SDK
Teams can build internal adapters for proprietary systems.

### Why this matters
Your environment already has specialized internal systems. The platform must embrace that reality instead of pretending everything is GitHub + Slack + Docker.

---

## 15.2 Adapter Contract

Each adapter should declare:

- system name
- authentication method
- capabilities exposed
- object types supported
- read vs write permissions
- rate limits
- failure semantics
- metadata schema
- policy tags

### Example capability families
- get_story
- search_docs
- fetch_repo_metadata
- list_prs
- clone_repo
- run_pipeline
- query_test_results
- fetch_dashboard
- fetch_alerts
- publish_comment
- open_pr

---

## 16. Multi-Repo Strategy

This project will fail if it only works well on a small single repo.

### Required multi-repo capabilities
- determine impacted repos from story and dependency graph
- select a primary repo and secondary repos
- retrieve summarized context from secondary repos
- make coordinated changes where justified
- generate either single-repo PRs or linked PR bundles

### Suggested data structures
- service graph
- repo ownership map
- API consumer-provider graph
- deployment dependency graph
- library/version dependency graph

---

## 17. Autonomy Modes

The system should support explicit autonomy levels.

### Mode 0: Advisory
Read-only. Produces plan and suggested changes only.

### Mode 1: Drafting
Can generate code patches and tests locally, but no writeback.

### Mode 2: Controlled execution
Can create branches, commit changes, and run validation.

### Mode 3: PR automation
Can open PRs automatically after passing policy gates.

### Mode 4: Managed remediation
Can process low-risk classes of work automatically with preconfigured review rules.

Default enterprise posture should start with Mode 1 or 2.

---

## 18. Key User Workflow: Story to PR

### Step 1: Select work item
User picks a Jira story or issue.

### Step 2: Normalize intent
System extracts acceptance criteria, linked docs, owners, dependencies, and risk hints.

### Step 3: Assemble context
System gathers relevant docs, code maps, related services, prior PRs, tests, dashboards, and API contracts.

### Step 4: Draft plan
System proposes:
- impacted repos
- expected files/modules
- required code/test/doc changes
- validation plan
- assumptions and open questions

### Step 5: Human checkpoint
User approves, edits, or narrows scope.

### Step 6: Execute changes
System performs code/test/doc updates in sandboxed workspaces.

### Step 7: Validate
System runs required checks and summarizes outcomes.

### Step 8: Compose PR
System prepares branch, commits, PR title/body, linked story references, evidence, and reviewer suggestions.

### Step 9: Review refinement
System responds to reviewer feedback under the same governance model.

---

## 19. Initial Open-Source Strategy

## 19.1 What to build from scratch
Build the differentiated control plane from scratch:

- workflow orchestration layer
- context packaging strategy
- enterprise adapter framework
- policy engine
- evaluation harness
- story-to-PR domain model
- multi-repo context graph
- evidence-centric PR composer

## 19.2 What to reuse or learn from
Reuse patterns, standards, and proven components where possible:

- open protocols for tool connectivity
- sandbox execution approaches
- repo mapping approaches
- issue-to-PR flows
- PR automation patterns
- evaluation and replay techniques

## 19.3 Open-source posture
- Give credit clearly where patterns or code are reused.
- Prefer modular dependencies over copy-paste architecture.
- Keep the core open and documented.
- Make connectors and policies pluggable.

---

## 20. Competitive / Inspiration Matrix

## 20.1 Goose-like strengths to learn from
- local-first execution
- extensibility
- tool connectivity
- standard connector model
- openness and hackability

## 20.2 Stripe Minions-like strengths to learn from
- true end-to-end issue-to-PR focus
- one-shot or near one-shot execution ergonomics
- operational integration into real engineering workflows
- high emphasis on merged PR throughput and usefulness

## 20.3 CodeConductor-like strengths to learn from
- orchestration across a broad platform/tool ecosystem
- integrated testing and delivery mindset
- enterprise governance framing
- unifying tool sprawl behind a controlled interface

## 20.4 OpenHands-like strengths to learn from
- secure isolated runtimes
- extensibility
- cloud or self-hosted execution
- large-scale agent orchestration

## 20.5 SWE-agent-like strengths to learn from
- issue-driven execution model
- benchmark orientation
- ability to convert an issue into actionable code changes

## 20.6 Aider-like strengths to learn from
- repository map strategy
- selective context discipline
- practical code-editing workflows

## 20.7 GitHub Copilot agent workflow strengths to learn from
- frictionless PR invocation from the developer workflow
- issue/PR/task entry points
- incremental path from prompt to branch to PR

---

## 21. Product Differentiation Summary

The product should stand out because it combines all of the following in one coherent architecture:

- **story-first orchestration**, not just code generation
- **multi-system context assembly**, not just repo chat
- **multi-repo reasoning**, not just single workspace editing
- **policy-governed autonomy**, not just raw agent execution
- **enterprise adapter model**, not just consumer developer tools
- **open-source extensibility**, not just SaaS lock-in

---

## 22. MVP Definition

## 22.1 MVP scope
Build an MVP that supports:

- Jira story intake
- Confluence doc retrieval
- GitHub repo access
- repo map generation
- targeted code retrieval
- local/sandbox code editing
- lint + unit test execution
- PR draft generation
- human approval checkpoints
- audit trail

### MVP constraints
- single organization
- limited repo count
- read/write support only for a small set of systems
- primarily single-repo tasks with light secondary-repo context

## 22.2 MVP user promise

> Give me a Jira story, let me review the plan, and produce a reviewable PR draft with evidence.

---

## 23. Phase Roadmap

## Phase 0: Foundations
- repo mapper
- connector framework
- task model
- workflow engine
- secure runtime
- basic UI/CLI

## Phase 1: Story-to-PR MVP
- Jira + Confluence + GitHub
- plan generation
- sandbox editing
- lint/unit tests
- PR draft creation

## Phase 2: Enterprise SDLC expansion
- Artifactory
- API registry / Kong / PPaaS
- SonarQube
- GitHub Advanced Security
- Postman / contract testing
- Datadog / Grafana signal retrieval
- reviewer suggestion and ownership graph

## Phase 3: Multi-repo and migration factory
- cross-repo change sets
- linked PR bundles
- campaign orchestration
- repetitive modernization playbooks

## Phase 4: Managed autonomy
- low-risk auto-remediation
- policy templates
- approval routing
- benchmark-based release gating

---

## 24. Risks and Mitigations

### Risk 1: Too much context, poor quality outputs
**Mitigation:** selective retrieval, repo maps, staged context expansion.

### Risk 2: Tool sprawl and brittle integrations
**Mitigation:** strong adapter contract, capability registry, policy-tagged tool layer.

### Risk 3: Security concerns with code execution and secrets
**Mitigation:** sandboxing, short-lived credentials, scoped permissions, audit logging.

### Risk 4: Reviewer distrust
**Mitigation:** evidence-rich PRs, explainability, bounded autonomy, easy diff tracing.

### Risk 5: Multi-repo reasoning becomes messy
**Mitigation:** service graph, explicit dependency graph, primary/secondary repo model.

### Risk 6: Team tries to boil the ocean
**Mitigation:** narrow MVP around story-to-PR in a small tool subset.

---

## 25. Success Metrics

### Product metrics
- median time from story selection to first usable plan
- median time from approved plan to PR draft
- percentage of PRs accepted with minimal human edits
- reduction in developer time spent on context gathering
- reduction in cycle time for low/medium complexity changes

### Quality metrics
- validation pass rate
- post-merge defect rate
- revert rate
- reviewer satisfaction
- hallucination / irrelevant change rate

### Platform metrics
- connector reliability
- sandbox execution success rate
- context retrieval precision
- command/tool failure rate

---

## 26. Recommended Technical Stack Direction

This is a directional view, not a hard mandate.

### Core platform
- backend control plane in a language strong for systems and service reliability
- Python or TypeScript SDKs for agent/workflow extensions
- PostgreSQL or equivalent relational store for run metadata and policy
- object store for artifacts
- vector or hybrid retrieval store only where it clearly adds value

### Execution
- isolated container workers
- Kubernetes-compatible runtime for scale
- local execution option for developer mode

### Knowledge and context
- code map generator
- dependency graph builder
- document retriever
- policy-aware context packaging service

### Integration
- MCP support where beneficial
- native adapters for core enterprise systems
- adapter SDK for internal systems

### Security
- vault integration
- short-lived tokens
- org/repo scoped permissions

### Observability
- metrics, traces, structured run logs, evaluation dashboards

---

## 27. Recommended Repository Structure

```text
story-to-pr/
  apps/
    web/
    cli/
    worker/
  services/
    orchestrator/
    context/
    planner/
    validator/
    pr-composer/
    policy/
    telemetry/
  adapters/
    jira/
    confluence/
    github/
    artifactory/
    sonarqube/
    datadog/
    postman/
    custom-sdk/
  runtimes/
    sandbox/
    local/
  packages/
    task-model/
    repo-map/
    graph/
    prompts/
    evals/
  docs/
  examples/
```

---

## 28. Engineering Build Guidance

### Core rule
Build the platform as if the orchestration layer will outlive any one model vendor or any one integration standard.

### Practical implications
- keep prompts versioned
- keep workflows explicit
- keep adapters isolated
- separate policy from agent logic
- separate retrieval from generation
- make every run replayable

---

## 29. Appendix: Mapping to Current Enterprise Tool Categories

### Planning
Use as story intake and requirements enrichment sources.

### Docs
Use for architecture, design rationale, runbooks, onboarding docs, and ADR context.

### Source control
Use for code access, branch/PR operations, reviewer hints, and prior change history.

### Artifact repositories
Use for build dependencies, package metadata, and version compatibility checks.

### API management
Use for service contracts, schema evolution, and compatibility analysis.

### CI/CD
Use for validation execution, deployment templates, and pipeline signal retrieval.

### Testing
Use for existing test inventory, execution results, and confidence reporting.

### Security
Use for vulnerability and policy checks.

### Observability
Use for incident-informed bug fixing and post-change evidence.

### Infrastructure
Use for environment metadata, runtime topology, and deployment constraints.

---

# 30. Extensive Prompt for Vibe Coding and Engineering

Use the following as the initial engineering prompt.

---

## Vibe Coding and Engineering Prompt

You are the founding engineering team for a new open-source, AI-native SDLC platform.

Your mission is to design and build a **story-to-PR orchestration system** that can take a Jira story or equivalent work item, assemble the right context across enterprise systems, reason over one or more codebases, make scoped code and test changes in isolated runtimes, run validations, and produce a reviewable pull request with evidence.

This is **not** a clone of any existing product.

It should combine the best ideas from:
- open, extensible agent frameworks
- issue-to-PR coding agents
- platform engineering orchestration layers
- repo-aware editing systems
- governed enterprise integration patterns

### Product requirements

Build a system with the following properties:

1. **Story-first workflow**
   - Start from Jira or equivalent work item.
   - Parse title, description, acceptance criteria, linked docs, labels, dependencies, and owners.
   - Normalize that into an internal task object.

2. **Context assembly engine**
   - Retrieve the minimum sufficient context from systems like docs, source control, API specs, tests, observability, and security tools.
   - Do not bloat prompts with irrelevant information.
   - Build compact, auditable context bundles per task step.

3. **Repo and multi-repo understanding**
   - Generate a structural map of repositories.
   - Support monorepo and multi-repo workflows.
   - Detect likely impacted files, modules, tests, services, and contracts.

4. **Execution orchestration**
   - Convert a task into an explicit step-by-step plan.
   - Execute code modifications in sandboxed workspaces.
   - Generate and run tests.
   - Retry only within bounded limits.

5. **Validation-first execution**
   - Run lint, build, unit tests, and configurable additional checks.
   - Capture artifacts and summarize pass/fail with evidence.

6. **PR composition**
   - Create branch, commits, and PR draft.
   - Include summary of changes, linked story, assumptions, test evidence, and known risks.

7. **Governed autonomy**
   - Support advisory, drafting, controlled execution, and PR automation modes.
   - Require explicit policy and approval gates for write actions.

8. **Open integration model**
   - Support native adapters, open-protocol tools, and a custom adapter SDK.
   - Make auth configurable and enterprise-friendly.

9. **Open-source quality bar**
   - Clear module boundaries.
   - Good documentation.
   - Testable components.
   - Reusable abstractions.
   - Attribution when patterns or code are reused.

### What to produce

Produce the following in order:

#### 1. Architecture package
- system architecture diagram in text form
- service decomposition
- data model for task, run, plan, context bundle, validation result, and PR package
- trust boundary and security model
- autonomy mode model
- connector/adapter contract

#### 2. MVP plan
Define a realistic MVP that supports:
- Jira intake
- Confluence retrieval
- GitHub integration
- repo mapping
- sandbox editing
- lint and unit tests
- PR draft generation

For the MVP, identify:
- required services
- external dependencies
- data flows
- API contracts
- out-of-scope items

#### 3. Repository design
Propose a monorepo structure for the platform codebase, including:
- apps
- core services
- adapters
- runtime workers
- prompt packs
- eval harness
- docs
- examples

#### 4. Implementation plan
Break delivery into milestones:
- milestone 0: foundations
- milestone 1: working story-to-plan
- milestone 2: sandbox execution + validation
- milestone 3: PR generation
- milestone 4: adapter SDK + policy engine

For each milestone include:
- objectives
- deliverables
- dependencies
- demo scenario
- success criteria

#### 5. Prompting and agent strategy
Define:
- which specialized agents/workers exist
- what each agent is allowed to do
- what inputs/outputs each agent receives
- how context is packaged per step
- how retry logic works
- how human approvals interrupt and resume execution

#### 6. Evaluation strategy
Design an eval framework with:
- golden task set
- offline replay
- correctness metrics
- code quality metrics
- validation metrics
- reviewer acceptance metrics
- safety and policy adherence checks

#### 7. Security model
Specify:
- secret handling
- sandboxing
- auth patterns
- audit log design
- data retention assumptions
- least-privilege policy patterns

### Hard constraints

- Do not design this as a generic chat app.
- Do not couple the system to a single LLM vendor.
- Do not assume only one repository.
- Do not assume perfect documentation.
- Do not dump whole repos into prompts.
- Do not give the agent unrestricted shell or production access.
- Do not hide uncertainty; expose assumptions and missing context.

### Technical preferences

- Prefer modular services and reusable SDKs.
- Prefer explicit workflows over magical hidden behavior.
- Prefer standards-based integration where practical.
- Prefer isolated execution environments.
- Prefer replayable runs and versioned prompts.
- Prefer evidence-rich outputs over vague confidence language.

### Deliverable format

Return your answer in the following sections:

1. Product interpretation
2. Architecture overview
3. Core services
4. Data model
5. Connector framework design
6. Multi-repo strategy
7. Execution workflow
8. Validation framework
9. Security and policy model
10. MVP scope
11. Milestone plan
12. Key technical risks
13. Open-source strategy
14. Immediate next implementation steps

### Final instruction

Think like a founding platform architect, not a demo builder.

The output must be practical enough that a strong engineering team could begin implementation immediately.

---

## 31. Recommendation on How to Start

The right first move is not to build all connectors.

The right first move is to prove the narrow loop:

**Jira story -> context bundle -> repo map -> change plan -> sandbox edit -> validation -> PR draft**

If that loop is weak, the platform will be noise.
If that loop is strong, the rest can scale.

---

## 32. Final Take

The winning product here is not “AI that codes.”

It is **AI that understands the software delivery system well enough to turn intent into safe, reviewable engineering outcomes**.

That is the real gap in the market, and it is big enough to justify a serious open-source project.

