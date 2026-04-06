// ============================================================================
// Pinions Worker — Background Task Execution Engine
// ============================================================================

import type { Task, Run, TaskStatus, StepResult, RunId } from '@pinions/task-model';

// ─── Worker Configuration ───────────────────────────────────────────────────

export interface WorkerConfig {
  concurrency: number;
  pollIntervalMs: number;
  stepTimeoutMs: number;
  maxRetries: number;
  sandboxType: 'local' | 'container' | 'vm';
}

const DEFAULT_CONFIG: WorkerConfig = {
  concurrency: 3,
  pollIntervalMs: 5000,
  stepTimeoutMs: 300000,
  maxRetries: 3,
  sandboxType: 'local',
};

// ─── Task Queue ─────────────────────────────────────────────────────────────

interface QueuedTask {
  task: Task;
  priority: number;
  queuedAt: string;
}

class TaskQueue {
  private queue: QueuedTask[] = [];

  enqueue(task: Task, priority: number = 0): void {
    this.queue.push({ task, priority, queuedAt: new Date().toISOString() });
    this.queue.sort((a, b) => b.priority - a.priority);
  }

  dequeue(): QueuedTask | undefined {
    return this.queue.shift();
  }

  get length(): number {
    return this.queue.length;
  }

  peek(): QueuedTask | undefined {
    return this.queue[0];
  }
}

// ─── Sandbox Manager ────────────────────────────────────────────────────────

interface Sandbox {
  id: string;
  type: 'local' | 'container' | 'vm';
  workspacePath: string;
  status: 'ready' | 'busy' | 'terminated';
  createdAt: string;
}

class SandboxManager {
  private sandboxes = new Map<string, Sandbox>();

  async create(type: 'local' | 'container' | 'vm' = 'local'): Promise<Sandbox> {
    const id = crypto.randomUUID();
    const sandbox: Sandbox = {
      id,
      type,
      workspacePath: `/tmp/pinions-sandbox-${id}`,
      status: 'ready',
      createdAt: new Date().toISOString(),
    };
    this.sandboxes.set(id, sandbox);
    console.log(`[Sandbox] Created ${type} sandbox: ${id}`);
    return sandbox;
  }

  async destroy(id: string): Promise<void> {
    const sandbox = this.sandboxes.get(id);
    if (sandbox) {
      sandbox.status = 'terminated';
      this.sandboxes.delete(id);
      console.log(`[Sandbox] Destroyed sandbox: ${id}`);
    }
  }

  get activeSandboxes(): number {
    return Array.from(this.sandboxes.values()).filter(s => s.status !== 'terminated').length;
  }
}

// ─── Worker ─────────────────────────────────────────────────────────────────

export class Worker {
  private config: WorkerConfig;
  private queue: TaskQueue;
  private sandboxManager: SandboxManager;
  private activeRuns = 0;
  private running = false;

  constructor(config: Partial<WorkerConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.queue = new TaskQueue();
    this.sandboxManager = new SandboxManager();
  }

  async start(): Promise<void> {
    this.running = true;
    console.log(`\n🔩 Pinions Worker started`);
    console.log(`   Concurrency: ${this.config.concurrency}`);
    console.log(`   Sandbox type: ${this.config.sandboxType}`);
    console.log(`   Polling every ${this.config.pollIntervalMs}ms\n`);

    while (this.running) {
      await this.processQueue();
      await new Promise(resolve => setTimeout(resolve, this.config.pollIntervalMs));
    }
  }

  async stop(): Promise<void> {
    this.running = false;
    console.log('🔩 Worker stopping...');
  }

  submitTask(task: Task): void {
    const priority = task.workItem.priority === 'critical' ? 4 : task.workItem.priority === 'high' ? 3 : task.workItem.priority === 'medium' ? 2 : 1;
    this.queue.enqueue(task, priority);
    console.log(`[Queue] Task ${task.id} queued (priority: ${priority}, queue length: ${this.queue.length})`);
  }

  private async processQueue(): Promise<void> {
    while (this.queue.length > 0 && this.activeRuns < this.config.concurrency) {
      const item = this.queue.dequeue();
      if (!item) break;

      this.activeRuns++;
      this.executeTask(item.task).finally(() => {
        this.activeRuns--;
      });
    }
  }

  private async executeTask(task: Task): Promise<void> {
    console.log(`[Worker] Starting execution for task ${task.id}`);

    const sandbox = await this.sandboxManager.create(this.config.sandboxType);
    
    try {
      // In a real implementation, this would:
      // 1. Clone repos into sandbox
      // 2. Execute plan steps
      // 3. Run validation
      // 4. Collect artifacts
      // 5. Update task state

      console.log(`[Worker] Task ${task.id} executing in sandbox ${sandbox.id}`);
      
      // Simulate execution
      await new Promise(resolve => setTimeout(resolve, 1000));

      console.log(`[Worker] Task ${task.id} completed successfully`);
    } catch (error) {
      console.error(`[Worker] Task ${task.id} failed:`, error);
    } finally {
      await this.sandboxManager.destroy(sandbox.id);
    }
  }

  getStatus(): { queueLength: number; activeRuns: number; activeSandboxes: number } {
    return {
      queueLength: this.queue.length,
      activeRuns: this.activeRuns,
      activeSandboxes: this.sandboxManager.activeSandboxes,
    };
  }
}

// ─── Entry Point ────────────────────────────────────────────────────────────

console.log(`
  ╔═══════════════════════════════════════════════════════════╗
  ║  🔩 Pinions Worker v0.1.0                                ║
  ║  AI-Native Story-to-PR Platform                          ║
  ║  Background Task Execution Engine                        ║
  ╚═══════════════════════════════════════════════════════════╝
`);

const worker = new Worker();
// In production: worker.start();
console.log('Worker initialized. Call worker.start() to begin processing.');
