import { useState, useCallback } from 'react'

// ─── Mock Data ──────────────────────────────────────────────────────────────

const MOCK_TASKS = [
  { id: 'TSK-001', storyId: 'PROJ-200', title: 'Implement user authentication flow', status: 'executing', risk: 'medium', priority: 'high', labels: ['auth', 'backend'], createdAt: '2026-04-05T14:30:00Z', step: 4 },
  { id: 'TSK-002', storyId: 'PROJ-203', title: 'Fix memory leak in worker process', status: 'validating', risk: 'high', priority: 'critical', labels: ['bug', 'performance'], createdAt: '2026-04-05T10:15:00Z', step: 5 },
  { id: 'TSK-003', storyId: 'PROJ-201', title: 'Add rate limiting to API endpoints', status: 'completed', risk: 'low', priority: 'medium', labels: ['api', 'security'], createdAt: '2026-04-04T16:00:00Z', step: 7 },
  { id: 'TSK-004', storyId: 'PROJ-204', title: 'Add OpenTelemetry instrumentation', status: 'awaiting_approval', risk: 'low', priority: 'medium', labels: ['observability'], createdAt: '2026-04-05T09:00:00Z', step: 3 },
  { id: 'TSK-005', storyId: 'PROJ-202', title: 'Migrate database schema for v2', status: 'planning', risk: 'critical', priority: 'high', labels: ['database', 'migration'], createdAt: '2026-04-05T18:00:00Z', step: 2 },
]

const PIPELINE_STAGES = [
  { id: 'intake', icon: '🎫', label: 'Story Intake' },
  { id: 'context', icon: '🔍', label: 'Context Assembly' },
  { id: 'plan', icon: '📋', label: 'Plan Generation' },
  { id: 'approve', icon: '✅', label: 'Approval' },
  { id: 'execute', icon: '⚡', label: 'Execution' },
  { id: 'validate', icon: '🧪', label: 'Validation' },
  { id: 'pr', icon: '🚀', label: 'PR Draft' },
]

const ADAPTERS = [
  { id: 'jira', name: 'Jira Cloud', icon: '🎫', status: 'connected', desc: 'Story intake & tracking', caps: 4 },
  { id: 'confluence', name: 'Confluence', icon: '📄', status: 'connected', desc: 'Documentation retrieval', caps: 2 },
  { id: 'github', name: 'GitHub', icon: '🐙', status: 'connected', desc: 'Source control & PRs', caps: 8 },
  { id: 'artifactory', name: 'Artifactory', icon: '📦', status: 'stub', desc: 'Build artifacts', caps: 2 },
  { id: 'sonarqube', name: 'SonarQube', icon: '🔬', status: 'stub', desc: 'Code quality', caps: 2 },
  { id: 'datadog', name: 'Datadog', icon: '📊', status: 'stub', desc: 'Observability', caps: 3 },
  { id: 'postman', name: 'Postman', icon: '📬', status: 'stub', desc: 'API testing', caps: 2 },
  { id: 'harness', name: 'Harness', icon: '🔄', status: 'planned', desc: 'CI/CD pipelines', caps: 0 },
]

const ACTIVITY = [
  { icon: '🚀', title: 'PR #42 opened for PROJ-201', time: '2 hours ago', type: 'success' },
  { icon: '✅', title: 'Validation passed for TSK-002 (6/6 checks)', time: '3 hours ago', type: 'success' },
  { icon: '⚡', title: 'Executing changes for PROJ-200', time: '4 hours ago', type: 'info' },
  { icon: '📋', title: 'Plan approved for PROJ-204', time: '5 hours ago', type: 'info' },
  { icon: '🔍', title: 'Context assembled: 3 docs, 12 files, 2 APIs', time: '5 hours ago', type: 'neutral' },
  { icon: '🎫', title: 'New story ingested: PROJ-202', time: '6 hours ago', type: 'neutral' },
]

// ─── Helper Functions ───────────────────────────────────────────────────────

function getStatusBadge(status) {
  const map = {
    created: { cls: 'badge-neutral', label: 'Created' },
    context_assembly: { cls: 'badge-info', label: 'Gathering Context' },
    planning: { cls: 'badge-info', label: 'Planning' },
    awaiting_approval: { cls: 'badge-warning', label: 'Awaiting Approval' },
    executing: { cls: 'badge-primary', label: 'Executing' },
    validating: { cls: 'badge-info', label: 'Validating' },
    composing_pr: { cls: 'badge-primary', label: 'Composing PR' },
    completed: { cls: 'badge-success', label: 'Completed' },
    failed: { cls: 'badge-error', label: 'Failed' },
  }
  const s = map[status] || { cls: 'badge-neutral', label: status }
  return <span className={`badge ${s.cls}`}>{s.label}</span>
}

function getRiskBadge(risk) {
  const map = { low: 'badge-success', medium: 'badge-warning', high: 'badge-error', critical: 'badge-error' }
  return <span className={`badge ${map[risk] || 'badge-neutral'}`}>{risk}</span>
}

function getPipelineStatus(step) {
  return PIPELINE_STAGES.map((s, i) => {
    if (i < step - 1) return 'completed'
    if (i === step - 1) return 'active'
    return 'pending'
  })
}

// ─── Dashboard Page ─────────────────────────────────────────────────────────

function DashboardPage() {
  const activeTask = MOCK_TASKS[0]
  const stageStatuses = getPipelineStatus(activeTask.step)

  return (
    <div>
      <div className="page-header fade-in">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-description">Story-to-PR orchestration overview</p>
        </div>
        <button className="btn btn-primary btn-lg" id="new-task-btn">
          ⚡ New Story-to-PR
        </button>
      </div>

      {/* Story Input */}
      <div className="story-input-container fade-in fade-in-delay-1">
        <span style={{ fontSize: '1.4rem' }}>🎫</span>
        <input
          className="story-input"
          placeholder="Enter a Jira story ID or paste a story URL to start..."
          id="story-input"
        />
        <button className="btn btn-primary">Start Pipeline</button>
      </div>

      {/* Stats Grid */}
      <div className="dashboard-grid fade-in fade-in-delay-2">
        {[
          { title: 'Active Runs', value: '3', icon: '⚡', color: '--accent-primary' },
          { title: 'Completed Today', value: '7', icon: '✅', color: '--status-success' },
          { title: 'Validation Rate', value: '94%', icon: '🧪', color: '--accent-cyan' },
          { title: 'Avg Time to PR', value: '18m', icon: '🚀', color: '--accent-secondary' },
        ].map((stat, i) => (
          <div className="card" key={i} style={{ '--mx': '50%', '--my': '50%' }}
               onMouseMove={(e) => {
                 const rect = e.currentTarget.getBoundingClientRect()
                 e.currentTarget.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`)
                 e.currentTarget.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`)
               }}>
            <div className="card-header">
              <span className="card-title">{stat.title}</span>
              <span className="card-icon" style={{ background: `var(${stat.color}, rgba(99,102,241,0.1))` + '19', color: `var(${stat.color})` }}>
                {stat.icon}
              </span>
            </div>
            <div className="card-value">{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Pipeline Visualization */}
      <div className="card fade-in fade-in-delay-3" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="card-header">
          <span className="card-title">Active Pipeline — {activeTask.storyId}</span>
          {getStatusBadge(activeTask.status)}
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
          {activeTask.title}
        </p>
        <div className="pipeline">
          {PIPELINE_STAGES.map((stage, i) => (
            <div key={stage.id} style={{ display: 'flex', alignItems: 'center' }}>
              <div className="pipeline-stage">
                <div className={`pipeline-node ${stageStatuses[i]}`}>
                  {stageStatuses[i] === 'completed' ? '✓' : stage.icon}
                </div>
                <span className="pipeline-label">{stage.label}</span>
              </div>
              {i < PIPELINE_STAGES.length - 1 && (
                <div className={`pipeline-connector ${stageStatuses[i] === 'completed' ? 'completed' : stageStatuses[i] === 'active' ? 'active' : ''}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Row */}
      <div className="dashboard-row fade-in fade-in-delay-4">
        {/* Recent Tasks */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent Tasks</span>
            <button className="btn btn-ghost btn-sm">View All →</button>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Story</th>
                <th>Title</th>
                <th>Status</th>
                <th>Risk</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_TASKS.map(task => (
                <tr key={task.id}>
                  <td><code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--accent-primary)' }}>{task.storyId}</code></td>
                  <td style={{ maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{task.title}</td>
                  <td>{getStatusBadge(task.status)}</td>
                  <td>{getRiskBadge(task.risk)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Activity Feed */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Activity Feed</span>
          </div>
          <div className="timeline">
            {ACTIVITY.map((item, i) => (
              <div className="timeline-item" key={i}>
                <div className="timeline-dot">{item.icon}</div>
                <div className="timeline-content">
                  <div className="timeline-title">{item.title}</div>
                  <div className="timeline-time">{item.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Tasks Page ─────────────────────────────────────────────────────────────

function TasksPage({ onSelectTask }) {
  return (
    <div>
      <div className="page-header fade-in">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-description">All story-to-PR tasks</p>
        </div>
        <button className="btn btn-primary">⚡ New Task</button>
      </div>

      <div className="card fade-in fade-in-delay-1">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Story</th>
              <th>Title</th>
              <th>Status</th>
              <th>Risk</th>
              <th>Priority</th>
              <th>Labels</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_TASKS.map(task => (
              <tr key={task.id} onClick={() => onSelectTask(task)}>
                <td><code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{task.id}</code></td>
                <td><code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--accent-primary)' }}>{task.storyId}</code></td>
                <td>{task.title}</td>
                <td>{getStatusBadge(task.status)}</td>
                <td>{getRiskBadge(task.risk)}</td>
                <td><span className="badge badge-neutral">{task.priority}</span></td>
                <td>{task.labels.map(l => <span key={l} className="badge badge-neutral" style={{ marginRight: 4 }}>{l}</span>)}</td>
                <td style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>{new Date(task.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Task Detail Page ───────────────────────────────────────────────────────

function TaskDetailPage({ task, onBack }) {
  const stageStatuses = getPipelineStatus(task.step)

  const planSteps = [
    { desc: <><strong>Analyze</strong> codebase structure and identify exact change locations</>, done: task.step > 1 },
    { desc: <><strong>Implement</strong> required changes in auth-service repository</>, done: task.step > 2 },
    { desc: <><strong>Create/update</strong> tests for changes in auth-service</>, done: task.step > 3 },
    { desc: <><strong>Run</strong> all validation checks (lint, build, tests, security)</>, done: task.step > 4 },
    { desc: <><strong>Update</strong> API documentation</>, done: task.step > 5 },
    { desc: <><strong>Review</strong> changes and approve for PR creation</>, done: task.step > 6 },
  ]

  return (
    <div>
      <div className="page-header fade-in">
        <div>
          <button className="btn btn-ghost" onClick={onBack} style={{ marginBottom: 'var(--space-2)' }}>← Back to Tasks</button>
          <h1 className="page-title">{task.title}</h1>
          <p className="page-description">
            <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)' }}>{task.storyId}</code> · {task.id}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          {getStatusBadge(task.status)}
          {getRiskBadge(task.risk)}
        </div>
      </div>

      {/* Pipeline */}
      <div className="card fade-in fade-in-delay-1" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="card-header">
          <span className="card-title">Pipeline Progress</span>
        </div>
        <div className="pipeline">
          {PIPELINE_STAGES.map((stage, i) => (
            <div key={stage.id} style={{ display: 'flex', alignItems: 'center' }}>
              <div className="pipeline-stage">
                <div className={`pipeline-node ${stageStatuses[i]}`}>
                  {stageStatuses[i] === 'completed' ? '✓' : stage.icon}
                </div>
                <span className="pipeline-label">{stage.label}</span>
              </div>
              {i < PIPELINE_STAGES.length - 1 && (
                <div className={`pipeline-connector ${stageStatuses[i] === 'completed' ? 'completed' : stageStatuses[i] === 'active' ? 'active' : ''}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="dashboard-row-equal fade-in fade-in-delay-2">
        {/* Plan Steps */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Execution Plan</span>
            <span className="badge badge-info">{planSteps.filter(s => s.done).length}/{planSteps.length} steps</span>
          </div>
          <div className="step-list">
            {planSteps.map((step, i) => (
              <div className="step-item" key={i}>
                <div className={`step-number ${step.done ? 'done' : ''}`}>
                  {step.done ? '✓' : i + 1}
                </div>
                <div className="step-desc">{step.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Context & Evidence */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Context Bundle</span>
            <span className="badge badge-info">~12,400 tokens</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-2)' }}>Sources</div>
              <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                <span className="badge badge-primary">📄 2 Confluence docs</span>
                <span className="badge badge-primary">💻 4 source files</span>
                <span className="badge badge-primary">🧪 1 test file</span>
                <span className="badge badge-primary">📐 1 API spec</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-2)' }}>Impacted Repos</div>
              <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                <span className="badge badge-info">🐙 auth-service (primary)</span>
                <span className="badge badge-neutral">api-gateway (secondary)</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-2)' }}>Assumptions</div>
              <ul style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', paddingLeft: 'var(--space-6)' }}>
                <li>Main branch is stable — all CI passes</li>
                <li>OAuth provider credentials are configured</li>
                <li>No breaking API changes needed</li>
              </ul>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-2)' }}>Validation Results</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {['Lint ✅', 'Build ✅', 'Unit Tests ✅ (42 passed)', 'Security Scan ✅'].map((v, i) => (
                  <div key={i} style={{ fontSize: '0.85rem', color: 'var(--status-success)' }}>{v}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PR Preview */}
      {task.step >= 5 && (
        <div className="card fade-in fade-in-delay-3" style={{ marginTop: 'var(--space-6)' }}>
          <div className="card-header">
            <span className="card-title">PR Preview</span>
            <button className="btn btn-primary btn-sm">Open PR →</button>
          </div>
          <div className="pr-preview">
            <div className="pr-preview-header">
              <span style={{ fontSize: '1rem' }}>🔀</span>
              <span style={{ fontWeight: 600 }}>[{task.storyId}] {task.title}</span>
              <span className="badge badge-success" style={{ marginLeft: 'auto' }}>Ready for review</span>
            </div>
            <div className="pr-preview-body">
              <h3>📝 Summary</h3>
              <p>Implementation of OAuth2-based authentication flow with support for email/password and social login providers (Google, GitHub). Includes JWT token issuance, refresh token rotation, rate limiting, and session management.</p>
              
              <h3>🎫 Linked Story</h3>
              <p><a href="#">{task.storyId}</a> — {task.title}</p>

              <h3>📂 Changes</h3>
              <ul>
                <li><code>src/auth/handler.ts</code> — New auth handler with OAuth2 flow</li>
                <li><code>src/auth/jwt.ts</code> — JWT creation and validation utilities</li>
                <li><code>src/middleware/auth.ts</code> — Authentication middleware</li>
                <li><code>src/auth/rate-limiter.ts</code> — Login rate limiting</li>
                <li><code>tests/auth.test.ts</code> — Comprehensive auth test suite</li>
              </ul>

              <h3>🧪 Test Evidence</h3>
              <p>✅ 42 tests passed · 87% coverage · 0 vulnerabilities · All quality gates passed</p>

              <h3>⚠️ Known Risks</h3>
              <ul>
                <li>Changes span auth-service (primary) and api-gateway (secondary)</li>
                <li>Rate limiting configuration may need tuning in production</li>
              </ul>

              <h3>🔄 Rollback Notes</h3>
              <p>Revert merge commit and verify service health. No data migration required.</p>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 'var(--space-6)', borderTop: '1px solid var(--glass-border)', paddingTop: 'var(--space-4)' }}>
                Generated by Pinions — AI-Native Story-to-PR Platform
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Adapters Page ──────────────────────────────────────────────────────────

function AdaptersPage() {
  return (
    <div>
      <div className="page-header fade-in">
        <div>
          <h1 className="page-title">Adapters</h1>
          <p className="page-description">Manage integrated systems and connectors</p>
        </div>
        <button className="btn btn-secondary">+ Add Adapter</button>
      </div>

      <div className="adapters-grid fade-in fade-in-delay-1">
        {ADAPTERS.map(adapter => (
          <div className="adapter-card" key={adapter.id}>
            <div className="adapter-icon">{adapter.icon}</div>
            <div className="adapter-name">{adapter.name}</div>
            <div className="adapter-desc">{adapter.desc}</div>
            <div className="adapter-status">
              <div className="status-dot" style={{
                background: adapter.status === 'connected' ? 'var(--status-success)' : adapter.status === 'stub' ? 'var(--status-warning)' : 'var(--text-muted)',
                boxShadow: adapter.status === 'connected' ? '0 0 8px var(--status-success)' : 'none',
                animation: adapter.status === 'connected' ? 'pulse-glow 2s ease-in-out infinite' : 'none',
              }} />
              <span style={{ color: adapter.status === 'connected' ? 'var(--status-success)' : adapter.status === 'stub' ? 'var(--status-warning)' : 'var(--text-muted)' }}>
                {adapter.status === 'connected' ? 'Connected' : adapter.status === 'stub' ? 'Stub' : 'Planned'}
              </span>
              <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.7rem' }}>{adapter.caps} capabilities</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Workflow Page ───────────────────────────────────────────────────────────

function WorkflowsPage() {
  const workflows = [
    { id: 'story-to-pr', name: 'Story to PR', desc: 'Complete workflow from Jira story to reviewable PR', steps: 6, active: true },
    { id: 'bug-fix', name: 'Bug to Fix', desc: 'Bug triage, root cause analysis, fix, and PR', steps: 6, active: true },
    { id: 'migration', name: 'Migration Factory', desc: 'Repetitive changes across many repos using playbooks', steps: 8, active: false },
    { id: 'security', name: 'Security Remediation', desc: 'Fix security findings with compatibility validation', steps: 5, active: false },
  ]

  return (
    <div>
      <div className="page-header fade-in">
        <div>
          <h1 className="page-title">Workflows</h1>
          <p className="page-description">Orchestration templates for automated SDLC</p>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 'var(--space-4)' }} className="fade-in fade-in-delay-1">
        {workflows.map(wf => (
          <div className="card" key={wf.id} style={{ cursor: 'pointer' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              <div style={{ fontSize: '2rem', minWidth: 50, textAlign: 'center' }}>
                {wf.id === 'story-to-pr' ? '🚀' : wf.id === 'bug-fix' ? '🐛' : wf.id === 'migration' ? '🔄' : '🛡️'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 'var(--space-1)' }}>{wf.name}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{wf.desc}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <span className="badge badge-neutral">{wf.steps} steps</span>
                <span className={`badge ${wf.active ? 'badge-success' : 'badge-neutral'}`}>
                  {wf.active ? 'Active' : 'Coming Soon'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Policy Page ────────────────────────────────────────────────────────────

function PolicyPage() {
  const autonomyModes = [
    { mode: 0, name: 'Advisory', desc: 'Read-only — produces plans and suggestions only', icon: '👁️', color: '--text-secondary' },
    { mode: 1, name: 'Drafting', desc: 'Generate patches locally, no writeback', icon: '✏️', color: '--status-info' },
    { mode: 2, name: 'Controlled', desc: 'Create branches, commit, run validation', icon: '🎮', color: '--accent-primary', active: true },
    { mode: 3, name: 'PR Automation', desc: 'Open PRs after passing policy gates', icon: '🤖', color: '--status-warning' },
    { mode: 4, name: 'Managed', desc: 'Auto-process low-risk work with review rules', icon: '🏭', color: '--status-error' },
  ]

  return (
    <div>
      <div className="page-header fade-in">
        <div>
          <h1 className="page-title">Policy & Governance</h1>
          <p className="page-description">Control autonomy levels, approval gates, and security policies</p>
        </div>
      </div>

      <div className="card fade-in fade-in-delay-1" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="card-header">
          <span className="card-title">Autonomy Mode</span>
          <span className="badge badge-primary">Current: Mode 2 — Controlled</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
          {autonomyModes.map(am => (
            <div key={am.mode} style={{
              padding: 'var(--space-4)',
              borderRadius: 'var(--radius-md)',
              border: `2px solid ${am.active ? 'var(--accent-primary)' : 'var(--glass-border)'}`,
              background: am.active ? 'rgba(99, 102, 241, 0.1)' : 'var(--bg-elevated)',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
            }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 'var(--space-2)' }}>{am.icon}</div>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 'var(--space-1)' }}>Mode {am.mode}</div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 'var(--space-2)' }}>{am.name}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{am.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="dashboard-row-equal fade-in fade-in-delay-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Active Policies</span>
          </div>
          <div className="step-list">
            {[
              { name: 'Security Baseline', desc: 'High-risk actions require human approval', icon: '🛡️' },
              { name: 'PR Governance', desc: 'PR creation requires user confirmation', icon: '🔒' },
              { name: 'Secret Protection', desc: 'Never expose secrets in logs or prompts', icon: '🔐' },
            ].map((p, i) => (
              <div className="step-item" key={i}>
                <div style={{ fontSize: '1.2rem' }}>{p.icon}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>{p.desc}</div>
                </div>
                <span className="badge badge-success" style={{ marginLeft: 'auto' }}>Enabled</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Audit Log</span>
          </div>
          <div className="timeline">
            {[
              { action: 'Plan approved', actor: 'dev@example.com', time: '2 min ago' },
              { action: 'Branch created', actor: 'system', time: '5 min ago' },
              { action: 'Context assembled', actor: 'system', time: '8 min ago' },
              { action: 'Task created', actor: 'dev@example.com', time: '10 min ago' },
            ].map((entry, i) => (
              <div className="timeline-item" key={i}>
                <div className="timeline-dot" style={{ fontSize: '0.7rem' }}>📋</div>
                <div className="timeline-content">
                  <div className="timeline-title">{entry.action}</div>
                  <div className="timeline-time">{entry.actor} · {entry.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Telemetry Page ─────────────────────────────────────────────────────────

function TelemetryPage() {
  return (
    <div>
      <div className="page-header fade-in">
        <div>
          <h1 className="page-title">Telemetry & Evaluation</h1>
          <p className="page-description">Metrics, observability, and quality tracking</p>
        </div>
        <button className="btn btn-secondary">Export Data</button>
      </div>

      <div className="dashboard-grid fade-in fade-in-delay-1">
        {[
          { title: 'Task Throughput', value: '142', sub: 'Last 30 days', icon: '📈' },
          { title: 'Avg Time to PR', value: '18m', sub: '▼ 23% vs last month', icon: '⏱️' },
          { title: 'PR Acceptance', value: '89%', sub: 'Merged with ≤2 edits', icon: '✅' },
          { title: 'Revert Rate', value: '1.2%', sub: '▼ from 2.8%', icon: '🔄' },
        ].map((m, i) => (
          <div className="card" key={i}>
            <div className="card-header">
              <span className="card-title">{m.title}</span>
              <span>{m.icon}</span>
            </div>
            <div className="card-value" style={{ fontSize: '2rem' }}>{m.value}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginTop: 'var(--space-2)' }}>{m.sub}</div>
          </div>
        ))}
      </div>

      <div className="dashboard-row-equal fade-in fade-in-delay-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Validation Metrics</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', marginTop: 'var(--space-2)' }}>
            {[
              { name: 'Lint Pass Rate', value: 98, color: 'var(--status-success)' },
              { name: 'Build Success', value: 95, color: 'var(--status-success)' },
              { name: 'Unit Test Pass', value: 94, color: 'var(--status-success)' },
              { name: 'Security Scan', value: 99, color: 'var(--status-success)' },
              { name: 'Reviewer Satisfaction', value: 87, color: 'var(--accent-primary)' },
            ].map((metric, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 'var(--space-2)' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{metric.name}</span>
                  <span style={{ fontWeight: 600, color: metric.color }}>{metric.value}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${metric.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Agent Performance</span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Agent</th>
                <th>Calls</th>
                <th>Success</th>
                <th>Avg Time</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'Story Analyst', calls: 142, success: '99%', time: '2.3s' },
                { name: 'Context Retriever', calls: 284, success: '97%', time: '4.1s' },
                { name: 'Change Planner', calls: 138, success: '95%', time: '8.7s' },
                { name: 'Code Editor', calls: 412, success: '91%', time: '12.4s' },
                { name: 'Test Author', calls: 198, success: '93%', time: '9.8s' },
                { name: 'Validator', calls: 856, success: '98%', time: '45.2s' },
                { name: 'PR Composer', calls: 127, success: '99%', time: '3.1s' },
              ].map((a, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{a.name}</td>
                  <td>{a.calls}</td>
                  <td><span className={`badge ${parseInt(a.success) >= 95 ? 'badge-success' : 'badge-warning'}`}>{a.success}</span></td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{a.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ─── Main App ───────────────────────────────────────────────────────────────

const PAGES = {
  dashboard: { icon: '📊', label: 'Dashboard' },
  tasks: { icon: '📋', label: 'Tasks' },
  workflows: { icon: '🔄', label: 'Workflows' },
  adapters: { icon: '🔌', label: 'Adapters' },
  policy: { icon: '🛡️', label: 'Policy' },
  telemetry: { icon: '📈', label: 'Telemetry' },
}

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [selectedTask, setSelectedTask] = useState(null)

  const handleSelectTask = useCallback((task) => {
    setSelectedTask(task)
    setCurrentPage('task-detail')
  }, [])

  const handleBack = useCallback(() => {
    setSelectedTask(null)
    setCurrentPage('tasks')
  }, [])

  const renderPage = () => {
    if (currentPage === 'task-detail' && selectedTask) return <TaskDetailPage task={selectedTask} onBack={handleBack} />
    switch (currentPage) {
      case 'dashboard': return <DashboardPage />
      case 'tasks': return <TasksPage onSelectTask={handleSelectTask} />
      case 'workflows': return <WorkflowsPage />
      case 'adapters': return <AdaptersPage />
      case 'policy': return <PolicyPage />
      case 'telemetry': return <TelemetryPage />
      default: return <DashboardPage />
    }
  }

  return (
    <div className="app-layout">
      {/* Header */}
      <header className="app-header" id="app-header">
        <div className="header-brand">
          <div className="header-logo">P</div>
          <div>
            <div className="header-title">Pinions</div>
            <div className="header-subtitle">Story to PR Platform</div>
          </div>
        </div>
        <div className="header-actions">
          <div className="header-status">
            <div className="status-dot" />
            <span>3 adapters connected</span>
          </div>
          <div className="header-status">
            <span>Mode 2 — Controlled</span>
          </div>
          <button className="btn btn-primary btn-sm">⚡ New Task</button>
        </div>
      </header>

      {/* Sidebar */}
      <nav className="app-sidebar" id="app-sidebar">
        <div className="sidebar-section">
          <div className="sidebar-section-label">Main</div>
          {Object.entries(PAGES).map(([key, page]) => (
            <button
              key={key}
              className={`sidebar-item ${currentPage === key ? 'active' : ''}`}
              onClick={() => { setCurrentPage(key); setSelectedTask(null) }}
              id={`nav-${key}`}
            >
              <span className="sidebar-icon">{page.icon}</span>
              <span>{page.label}</span>
              {key === 'tasks' && <span className="sidebar-badge">5</span>}
            </button>
          ))}
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-label">Adapters</div>
          {['Jira', 'Confluence', 'GitHub'].map(name => (
            <div className="sidebar-item" key={name} style={{ cursor: 'default' }}>
              <span className="status-dot" style={{ width: 6, height: 6 }} />
              <span style={{ fontSize: '0.8rem' }}>{name}</span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 'auto', padding: 'var(--space-4) var(--space-6)' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            Pinions v0.1.0<br/>
            AI-Native SDLC Platform<br/>
            Open Source · MIT License
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="app-main" id="app-main">
        {renderPage()}
      </main>
    </div>
  )
}
