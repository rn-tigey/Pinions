// ============================================================================
// Pinions Context Service — Context Assembly & Knowledge Management
// ============================================================================

import type {
  ContextBundle,
  ContextSource,
  CodeContext,
  DocumentContext,
  APIContract,
  TestContext,
  OperationalContext,
  WorkItem,
  TaskId,
} from '@pinions/task-model';
import type { AdapterRegistry, AdapterContext } from '@pinions/adapter-sdk';

// ─── Context Assembly Options ───────────────────────────────────────────────

export interface ContextAssemblyOptions {
  maxTokenBudget: number;
  includeDocs: boolean;
  includeCode: boolean;
  includeTests: boolean;
  includeAPIs: boolean;
  includeOperational: boolean;
  maxDocsPerSource: number;
  maxFilesPerRepo: number;
  codeRelevanceThreshold: number;
}

const DEFAULT_OPTIONS: ContextAssemblyOptions = {
  maxTokenBudget: 32000,
  includeDocs: true,
  includeCode: true,
  includeTests: true,
  includeAPIs: true,
  includeOperational: false,
  maxDocsPerSource: 5,
  maxFilesPerRepo: 20,
  codeRelevanceThreshold: 0.3,
};

// ─── Context Assembler ──────────────────────────────────────────────────────

export class ContextAssembler {
  private adapters: AdapterRegistry;
  private options: ContextAssemblyOptions;

  constructor(adapters: AdapterRegistry, options: Partial<ContextAssemblyOptions> = {}) {
    this.adapters = adapters;
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  async assembleContext(
    taskId: TaskId,
    workItem: WorkItem,
    keywords: string[],
    ctx: AdapterContext
  ): Promise<ContextBundle> {
    const sources: ContextSource[] = [];
    const codeContext: CodeContext[] = [];
    const documents: DocumentContext[] = [];
    const apiContracts: APIContract[] = [];
    const testContext: TestContext[] = [];
    const operationalContext: OperationalContext[] = [];
    let totalTokens = 0;

    // 1. Gather document context
    if (this.options.includeDocs) {
      const docResult = await this.gatherDocuments(workItem, keywords, ctx);
      documents.push(...docResult.docs);
      sources.push(...docResult.sources);
      totalTokens += docResult.tokens;
    }

    // 2. Gather code context
    if (this.options.includeCode && totalTokens < this.options.maxTokenBudget) {
      const codeResult = await this.gatherCodeContext(workItem, keywords, ctx);
      codeContext.push(...codeResult.contexts);
      sources.push(...codeResult.sources);
      totalTokens += codeResult.tokens;
    }

    // 3. Gather test context
    if (this.options.includeTests && totalTokens < this.options.maxTokenBudget) {
      const testResult = await this.gatherTestContext(workItem, ctx);
      testContext.push(...testResult.contexts);
      sources.push(...testResult.sources);
      totalTokens += testResult.tokens;
    }

    // 4. Gather API contracts
    if (this.options.includeAPIs && totalTokens < this.options.maxTokenBudget) {
      const apiResult = await this.gatherAPIContracts(workItem, keywords, ctx);
      apiContracts.push(...apiResult.contracts);
      sources.push(...apiResult.sources);
      totalTokens += apiResult.tokens;
    }

    // 5. Gather operational context
    if (this.options.includeOperational && totalTokens < this.options.maxTokenBudget) {
      const opsResult = await this.gatherOperationalContext(workItem, ctx);
      operationalContext.push(...opsResult.contexts);
      sources.push(...opsResult.sources);
      totalTokens += opsResult.tokens;
    }

    return {
      id: crypto.randomUUID(),
      taskId,
      assembledAt: new Date().toISOString(),
      sources,
      codeContext,
      documents,
      apiContracts,
      testContext,
      operationalContext,
      totalTokenEstimate: totalTokens,
    };
  }

  private async gatherDocuments(
    workItem: WorkItem,
    keywords: string[],
    ctx: AdapterContext
  ): Promise<{ docs: DocumentContext[]; sources: ContextSource[]; tokens: number }> {
    const docs: DocumentContext[] = [];
    const sources: ContextSource[] = [];
    let tokens = 0;

    // Pull from linked docs first
    for (const linkedDoc of workItem.linkedDocs) {
      docs.push({
        title: linkedDoc.title,
        url: linkedDoc.url,
        source: linkedDoc.source,
        content: `[Linked ${linkedDoc.type} document: ${linkedDoc.title}]`,
        relevanceScore: 1.0,
      });
      tokens += 200; // estimate
    }

    // Search document adapters
    const docAdapters = this.adapters.getByCapability('search_documents');
    for (const adapter of docAdapters) {
      try {
        const searchQuery = `${workItem.title} ${keywords.join(' ')}`;
        const result = await adapter.execute('search_documents', { query: searchQuery, limit: this.options.maxDocsPerSource }, ctx);
        const found = (result.documents || []) as DocumentContext[];
        docs.push(...found.slice(0, this.options.maxDocsPerSource));
        const docTokens = found.reduce((sum, d) => sum + this.estimateTokens(d.content), 0);
        tokens += docTokens;
        sources.push({
          adapterId: adapter.manifest.id,
          system: adapter.manifest.system,
          retrievedAt: new Date().toISOString(),
          itemCount: found.length,
          tokenEstimate: docTokens,
        });
      } catch {
        // Skip failed adapters gracefully
      }
    }

    return { docs, sources, tokens };
  }

  private async gatherCodeContext(
    workItem: WorkItem,
    keywords: string[],
    ctx: AdapterContext
  ): Promise<{ contexts: CodeContext[]; sources: ContextSource[]; tokens: number }> {
    const contexts: CodeContext[] = [];
    const sources: ContextSource[] = [];
    let tokens = 0;

    const scmAdapters = this.adapters.getByCapability('search_code');
    for (const adapter of scmAdapters) {
      try {
        const searchQuery = keywords.join(' ');
        const result = await adapter.execute('search_code', { query: searchQuery, limit: this.options.maxFilesPerRepo }, ctx);
        const files = (result.files || []) as Array<{ path: string; content: string; score: number }>;

        const codeCtx: CodeContext = {
          repoId: String(result.repoId || adapter.manifest.id),
          relevantFiles: files.map(f => ({
            path: f.path,
            content: f.content,
            relevanceScore: f.score,
            reason: `Matched keywords: ${searchQuery}`,
          })),
          relatedPRs: [],
          recentChanges: [],
        };

        contexts.push(codeCtx);
        const codeTokens = files.reduce((sum, f) => sum + this.estimateTokens(f.content || ''), 0);
        tokens += codeTokens;
        sources.push({
          adapterId: adapter.manifest.id,
          system: adapter.manifest.system,
          retrievedAt: new Date().toISOString(),
          itemCount: files.length,
          tokenEstimate: codeTokens,
        });
      } catch {
        // Skip failed adapters gracefully
      }
    }

    return { contexts, sources, tokens };
  }

  private async gatherTestContext(
    _workItem: WorkItem,
    _ctx: AdapterContext
  ): Promise<{ contexts: TestContext[]; sources: ContextSource[]; tokens: number }> {
    // MVP: Return empty — test context comes from repo scanning
    return { contexts: [], sources: [], tokens: 0 };
  }

  private async gatherAPIContracts(
    _workItem: WorkItem,
    _keywords: string[],
    _ctx: AdapterContext
  ): Promise<{ contracts: APIContract[]; sources: ContextSource[]; tokens: number }> {
    // MVP: Return empty — API contracts come from registry adapters
    return { contracts: [], sources: [], tokens: 0 };
  }

  private async gatherOperationalContext(
    _workItem: WorkItem,
    _ctx: AdapterContext
  ): Promise<{ contexts: OperationalContext[]; sources: ContextSource[]; tokens: number }> {
    // MVP: Return empty — operational data from observability adapters
    return { contexts: [], sources: [], tokens: 0 };
  }

  private estimateTokens(text: string): number {
    // Rough estimate: ~4 chars per token
    return Math.ceil(text.length / 4);
  }
}

// ─── Context Packager ───────────────────────────────────────────────────────

export class ContextPackager {
  /**
   * Package a context bundle into a compact string suitable for model input.
   * Applies token budget constraints and prioritization.
   */
  package(bundle: ContextBundle, maxTokens: number): string {
    const sections: string[] = [];
    let tokensUsed = 0;

    // Priority 1: Code context (most important for code generation)
    for (const code of bundle.codeContext) {
      if (tokensUsed >= maxTokens) break;
      const section = this.formatCodeContext(code);
      const sectionTokens = this.estimateTokens(section);
      if (tokensUsed + sectionTokens <= maxTokens) {
        sections.push(section);
        tokensUsed += sectionTokens;
      }
    }

    // Priority 2: Documents
    for (const doc of bundle.documents) {
      if (tokensUsed >= maxTokens) break;
      const section = `## Document: ${doc.title}\nSource: ${doc.source}\n\n${doc.content}`;
      const sectionTokens = this.estimateTokens(section);
      if (tokensUsed + sectionTokens <= maxTokens) {
        sections.push(section);
        tokensUsed += sectionTokens;
      }
    }

    // Priority 3: API contracts
    for (const api of bundle.apiContracts) {
      if (tokensUsed >= maxTokens) break;
      const section = `## API: ${api.name} v${api.version}\nType: ${api.type}\n\n${api.summary}`;
      const sectionTokens = this.estimateTokens(section);
      if (tokensUsed + sectionTokens <= maxTokens) {
        sections.push(section);
        tokensUsed += sectionTokens;
      }
    }

    return sections.join('\n\n---\n\n');
  }

  private formatCodeContext(code: CodeContext): string {
    const parts = [`## Repository: ${code.repoId}`];

    if (code.repoMap) {
      parts.push(`### Structure\n\`\`\`\n${code.repoMap.structure}\n\`\`\``);
    }

    for (const file of code.relevantFiles) {
      parts.push(
        `### ${file.path} (relevance: ${file.relevanceScore.toFixed(2)})\n` +
        `Reason: ${file.reason}\n` +
        (file.content ? `\`\`\`\n${file.content}\n\`\`\`` : `[Summary: ${file.summary || 'N/A'}]`)
      );
    }

    return parts.join('\n\n');
  }

  private estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }
}
