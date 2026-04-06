# Pinions Architecture

## System Architecture Diagram

```
                    ┌─────────────────────────┐
                    │    External Systems       │
                    │ Jira · Confluence · GitHub│
                    │ Artifactory · SonarQube  │
                    │ Datadog · Postman · CI/CD│
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │    Adapter Framework     │
                    │  ┌─────┐ ┌─────┐ ┌────┐│
                    │  │Jira │ │Confl│ │ GH ││
                    │  └─────┘ └─────┘ └────┘│
                    │  ┌─────┐ ┌─────┐ ┌────┐│
                    │  │Artif│ │Sonar│ │ DD ││
                    │  └─────┘ └─────┘ └────┘│
                    └────────────┬────────────┘
                                 │
    ┌───────────────────────────┬┤├────────────────────────────┐
    │                           ││                             │
    │  ┌─────────────┐  ┌──────▼▼───────┐  ┌──────────────┐  │
    │  │   Context    │  │  Orchestrator  │  │   Planner    │  │
    │  │   Service    │◄─┤  (Workflow     ├──►  (Task       │  │
    │  │  (Assembly)  │  │   Engine)      │  │   Decompose) │  │
    │  └──────┬───────┘  └───┬──┬──┬─────┘  └──────────────┘  │
    │         │              │  │  │                            │
    │         │         ┌────▼┐ │ ┌▼──────────┐               │
    │         │         │ Run ├─┤ │ Validation │               │
    │         │         │State│ │ │  Service   │               │
    │         │         └─────┘ │ └────────────┘               │
    │         │                 │                               │
    │  ┌──────▼───────┐  ┌─────▼──────────┐                   │
    │  │   Repo Map   │  │  PR Composer   │                   │
    │  │   Builder    │  │  (Evidence PR)  │                   │
    │  └──────────────┘  └────────────────┘                   │
    │                                                          │
    │  ┌──────────────┐  ┌────────────────┐                   │
    │  │ Policy Engine│  │  Telemetry &   │                   │
    │  │ (Governance) │  │  Evaluation    │                   │
    │  └──────────────┘  └────────────────┘                   │
    │                     CORE PLATFORM                        │
    └──────────────────────────────────────────────────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │   Experience Layer       │
                    │  ┌─────┐ ┌────┐ ┌────┐ │
                    │  │ Web │ │CLI │ │API │ │
                    │  │ UI  │ │    │ │SDK │ │
                    │  └─────┘ └────┘ └────┘ │
                    └─────────────────────────┘
```

## Service Decomposition

### Orchestrator
- **Purpose**: Central coordinator for all workflows
- **Responsibilities**: Task lifecycle, workflow selection, step dispatch, state management
- **Key interfaces**: Task CRUD, Run management, Event system

### Context Service
- **Purpose**: Intelligent context assembly from multiple systems
- **Responsibilities**: Progressive retrieval, token budgeting, context packaging
- **Key principle**: Pull minimum sufficient context, never dump whole repos

### Planner
- **Purpose**: Convert work items into executable step plans
- **Responsibilities**: Task decomposition, risk assessment, assumption tracking
- **Output**: Structured plan with ordered steps, risk factors, and approval gates

### Validator
- **Purpose**: Run and orchestrate all validation checks
- **Capabilities**: Lint, build, unit test, integration test, security scan
- **Output**: Structured pass/fail with evidence artifacts

### PR Composer
- **Purpose**: Generate evidence-rich pull requests
- **Output**: Branch, commits, PR body with linked story, test evidence, risks, rollback notes

### Policy Engine
- **Purpose**: Enforce governance and access control
- **Features**: Autonomy modes, approval gates, action restrictions, audit logging

### Telemetry
- **Purpose**: Metrics collection and quality evaluation
- **Features**: Run metrics, agent performance, golden task evaluation

## Data Model

### Core Entities
- **Task**: Normalized work item + execution state
- **Plan**: Step-by-step execution blueprint
- **Run**: Execution record with step results
- **ContextBundle**: Assembled context package
- **ValidationResult**: Check outcomes with artifacts
- **PRPackage**: Complete PR with evidence

### Relationships
```
WorkItem → Task → Plan → Run → ValidationResult → PRPackage
                    ↑
              ContextBundle
```

## Security Model

### Trust Boundaries
1. **User ↔ Platform**: Authenticated via SSO/OAuth
2. **Platform ↔ External Systems**: Scoped tokens per adapter
3. **Platform ↔ Sandbox**: Isolated runtime with short-lived credentials

### Key Security Features
- Secrets never in prompts or logs (redaction layer)
- Short-lived credentials for sandbox execution
- Least-privilege adapter permissions
- Comprehensive audit logging
- Tenant and team isolation

## Multi-Repo Strategy

### Approach
1. Identify impacted repos from story + dependency graph
2. Select primary repo (main changes) and secondary repos (context)
3. Generate focused context per repo
4. Create single-repo PRs or linked PR bundles

### Data Structures
- Service Graph: node-edge model of services
- Repo Ownership Map: team → repo → reviewers
- API Consumer-Provider Graph: service contract dependencies
