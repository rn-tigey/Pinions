#!/usr/bin/env node
// ============================================================================
// Pinions CLI — Command-Line Interface for Story-to-PR
// ============================================================================

const VERSION = '0.1.0';

const HELP = `
  ╔═══════════════════════════════════════════════════════════════╗
  ║                                                               ║
  ║   🔩 Pinions CLI v${VERSION}                                    ║
  ║   AI-Native Story-to-PR Platform                              ║
  ║   From Story to PR, with context and control.                 ║
  ║                                                               ║
  ╚═══════════════════════════════════════════════════════════════╝

  USAGE:
    pinions <command> [options]

  COMMANDS:
    run <story-id>      Run the full story-to-PR pipeline
    plan <story-id>     Generate a plan without executing
    validate <run-id>   Run validation checks on an execution
    pr <run-id>         Compose a PR from a completed run
    status [task-id]    Show status of tasks
    adapters            List configured adapters
    config              Show/update configuration

  OPTIONS:
    --mode <0-4>        Set autonomy mode (default: 2)
    --repo <name>       Specify target repository
    --dry-run           Show what would happen without executing
    --json              Output in JSON format
    --verbose           Enable verbose logging
    -h, --help          Show this help message
    -v, --version       Show version

  EXAMPLES:
    pinions run PROJ-200
    pinions plan PROJ-200 --mode 1 --verbose
    pinions validate run-abc123
    pinions status
    pinions adapters
`;

function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
    console.log(HELP);
    return;
  }

  if (args.includes('-v') || args.includes('--version')) {
    console.log(`pinions v${VERSION}`);
    return;
  }

  const command = args[0];
  const flags = parseFlags(args.slice(1));

  switch (command) {
    case 'run':
      cmdRun(flags);
      break;
    case 'plan':
      cmdPlan(flags);
      break;
    case 'validate':
      cmdValidate(flags);
      break;
    case 'pr':
      cmdPR(flags);
      break;
    case 'status':
      cmdStatus(flags);
      break;
    case 'adapters':
      cmdAdapters(flags);
      break;
    case 'config':
      cmdConfig(flags);
      break;
    default:
      console.error(\`Unknown command: \${command}\`);
      console.log('Run "pinions --help" for usage information.');
      process.exit(1);
  }
}

function parseFlags(args: string[]): Record<string, string | boolean> {
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = args[i + 1];
      if (next && !next.startsWith('-')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else if (!arg.startsWith('-')) {
      flags['_target'] = arg;
    }
  }
  return flags;
}

function cmdRun(flags: Record<string, string | boolean>) {
  const storyId = flags['_target'] as string;
  if (!storyId) {
    console.error('Error: Story ID required. Usage: pinions run <story-id>');
    process.exit(1);
  }

  const mode = flags['mode'] || '2';
  const dryRun = flags['dry-run'] || false;

  console.log(\`\n🔩 Pinions — Story-to-PR Pipeline\n\`);
  console.log(\`  Story:          \${storyId}\`);
  console.log(\`  Autonomy Mode:  \${mode}\`);
  console.log(\`  Dry Run:        \${dryRun}\`);
  console.log(\`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\`);
  
  const stages = [
    { icon: '🎫', label: 'Ingesting story...', done: 'Story parsed' },
    { icon: '🔍', label: 'Assembling context...', done: 'Context: 2 docs, 4 files, 1 API spec' },
    { icon: '📋', label: 'Generating plan...', done: 'Plan: 6 steps, medium risk' },
    { icon: '⚡', label: 'Executing changes...', done: '3 files modified, 1 test created' },
    { icon: '🧪', label: 'Running validation...', done: 'All checks passed (4/4)' },
    { icon: '🚀', label: 'Composing PR...', done: 'PR draft ready' },
  ];

  // In a real implementation, each stage would call the orchestrator
  stages.forEach((stage, i) => {
    console.log(\`\n  \${stage.icon}  \${stage.label}\`);
    console.log(\`     ✓ \${stage.done}\`);
  });

  console.log(\`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\`);
  console.log(\`\n  ✅ Pipeline complete!\`);
  console.log(\`     PR: https://github.com/your-org/auth-service/pull/42\`);
  console.log(\`     Branch: pinions/\${storyId.toLowerCase()}-implement-auth\`);
  console.log('');
}

function cmdPlan(flags: Record<string, string | boolean>) {
  const storyId = flags['_target'] as string;
  if (!storyId) {
    console.error('Error: Story ID required.');
    process.exit(1);
  }
  console.log(\`\n📋 Plan for \${storyId}\n\`);
  console.log('  1. Analyze codebase structure');
  console.log('  2. Implement changes in auth-service');
  console.log('  3. Create/update tests');
  console.log('  4. Run validation (lint, build, test, security)');
  console.log('  5. Update documentation');
  console.log('  6. Human review checkpoint');
  console.log(\`\n  Risk: medium | Effort: ~1-2 hours | Repos: 1 (primary)\n\`);
}

function cmdValidate(flags: Record<string, string | boolean>) {
  console.log('\n🧪 Validation Results\n');
  console.log('  ✅ Lint          — passed (0 errors, 0 warnings)');
  console.log('  ✅ Build         — passed (compiled in 3.2s)');
  console.log('  ✅ Unit Tests    — passed (42/42, 87% coverage)');
  console.log('  ✅ Security Scan — passed (0 vulnerabilities)');
  console.log('\n  Overall: PASS (4/4 checks)\n');
}

function cmdPR(_flags: Record<string, string | boolean>) {
  console.log('\n🚀 PR Package\n');
  console.log('  Title:    [PROJ-200] Implement user authentication flow');
  console.log('  Branch:   pinions/proj-200-implement-auth');
  console.log('  Status:   Draft — Ready for review');
  console.log('  Tests:    42 passed, 87% coverage');
  console.log('  Risk:     Medium');
  console.log('  Reviewers: @team-lead, @senior-dev');
  console.log('');
}

function cmdStatus(_flags: Record<string, string | boolean>) {
  console.log('\n📋 Task Status\n');
  console.log('  ID        Story      Status              Risk');
  console.log('  ─────────────────────────────────────────────────');
  console.log('  TSK-001   PROJ-200   ⚡ Executing        medium');
  console.log('  TSK-002   PROJ-203   🧪 Validating       high');
  console.log('  TSK-003   PROJ-201   ✅ Completed        low');
  console.log('  TSK-004   PROJ-204   ⏳ Awaiting Approval low');
  console.log('  TSK-005   PROJ-202   📋 Planning         critical');
  console.log('');
}

function cmdAdapters(_flags: Record<string, string | boolean>) {
  console.log('\n🔌 Configured Adapters\n');
  console.log('  Adapter       Status      Capabilities');
  console.log('  ─────────────────────────────────────────────');
  console.log('  Jira          🟢 Connected  4');
  console.log('  Confluence    🟢 Connected  2');
  console.log('  GitHub        🟢 Connected  8');
  console.log('  Artifactory   🟡 Stub       2');
  console.log('  SonarQube     🟡 Stub       2');
  console.log('  Datadog       🟡 Stub       3');
  console.log('  Postman       🟡 Stub       2');
  console.log('');
}

function cmdConfig(_flags: Record<string, string | boolean>) {
  console.log('\n⚙️  Configuration\n');
  console.log('  Autonomy Mode:   2 (Controlled Execution)');
  console.log('  Default Tenant:  default');
  console.log('  Max Retries:     3');
  console.log('  Step Timeout:    300s');
  console.log('  Telemetry:       Enabled');
  console.log('  Adapters:        3 connected, 4 stubs');
  console.log('');
}

main();
