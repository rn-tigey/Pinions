// ============================================================================
// Pinions Repo Map — Repository Structure Analysis
// ============================================================================

import type { RepoMap, ModuleInfo, DependencyInfo } from '@pinions/task-model';

// ─── File Tree Node ─────────────────────────────────────────────────────────

export interface FileTreeNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  size?: number;
  language?: string;
  children?: FileTreeNode[];
}

// ─── Language Detection ─────────────────────────────────────────────────────

const LANGUAGE_MAP: Record<string, string> = {
  '.ts': 'typescript', '.tsx': 'typescript',
  '.js': 'javascript', '.jsx': 'javascript',
  '.py': 'python',
  '.go': 'go',
  '.rs': 'rust',
  '.java': 'java',
  '.kt': 'kotlin',
  '.rb': 'ruby',
  '.cs': 'csharp',
  '.cpp': 'cpp', '.cc': 'cpp', '.h': 'cpp',
  '.swift': 'swift',
  '.php': 'php',
  '.scala': 'scala',
};

export function detectLanguage(filename: string): string | undefined {
  const ext = filename.substring(filename.lastIndexOf('.'));
  return LANGUAGE_MAP[ext];
}

// ─── Module Classification ──────────────────────────────────────────────────

const TEST_PATTERNS = [
  /\.test\.[jt]sx?$/,
  /\.spec\.[jt]sx?$/,
  /_test\.go$/,
  /test_.*\.py$/,
  /.*_test\.py$/,
  /Test\.java$/,
  /\.test\.ts$/,
];

const CONFIG_PATTERNS = [
  /\.config\.[jt]s$/,
  /\.ya?ml$/,
  /\.json$/,
  /\.toml$/,
  /\.env/,
  /Dockerfile/,
  /docker-compose/,
  /Makefile/,
  /\.ini$/,
];

const DOC_PATTERNS = [/\.md$/, /\.rst$/, /\.txt$/, /\.adoc$/];

const BUILD_PATTERNS = [
  /package\.json$/,
  /pom\.xml$/,
  /build\.gradle/,
  /Cargo\.toml$/,
  /go\.mod$/,
  /setup\.py$/,
  /pyproject\.toml$/,
  /\.csproj$/,
];

export function classifyFile(
  path: string
): 'source' | 'test' | 'config' | 'doc' | 'build' | 'other' {
  if (TEST_PATTERNS.some((p) => p.test(path))) return 'test';
  if (BUILD_PATTERNS.some((p) => p.test(path))) return 'build';
  if (DOC_PATTERNS.some((p) => p.test(path))) return 'doc';
  if (CONFIG_PATTERNS.some((p) => p.test(path))) return 'config';
  if (detectLanguage(path)) return 'source';
  return 'other';
}

// ─── Repo Map Builder ───────────────────────────────────────────────────────

export interface RepoMapOptions {
  maxDepth?: number;
  excludePatterns?: string[];
  includeFileContent?: boolean;
  maxFiles?: number;
}

const DEFAULT_EXCLUDES = [
  'node_modules',
  '.git',
  'dist',
  'build',
  '__pycache__',
  '.next',
  '.cache',
  'vendor',
  'target',
  'coverage',
  '.idea',
  '.vscode',
];

export class RepoMapBuilder {
  private options: Required<RepoMapOptions>;

  constructor(options: RepoMapOptions = {}) {
    this.options = {
      maxDepth: options.maxDepth ?? 10,
      excludePatterns: options.excludePatterns ?? DEFAULT_EXCLUDES,
      includeFileContent: options.includeFileContent ?? false,
      maxFiles: options.maxFiles ?? 5000,
    };
  }

  /**
   * Build a repo map from a file tree.
   * In a real implementation, this would scan the filesystem.
   * For the MVP, we accept a pre-built file tree.
   */
  buildFromTree(tree: FileTreeNode[], repoName: string): RepoMap {
    const modules: ModuleInfo[] = [];
    const allFiles = this.flattenTree(tree);

    for (const file of allFiles.slice(0, this.options.maxFiles)) {
      modules.push({
        path: file.path,
        type: classifyFile(file.path),
        language: file.language || detectLanguage(file.name),
        description: this.inferDescription(file),
      });
    }

    const structure = this.renderTree(tree, 0);
    const entryPoints = this.detectEntryPoints(modules);
    const dependencies = this.detectDependencies(allFiles);

    return {
      structure,
      modules,
      dependencies,
      entryPoints,
    };
  }

  private flattenTree(nodes: FileTreeNode[]): FileTreeNode[] {
    const result: FileTreeNode[] = [];
    for (const node of nodes) {
      if (node.type === 'file') {
        result.push(node);
      }
      if (node.children) {
        result.push(...this.flattenTree(node.children));
      }
    }
    return result;
  }

  private renderTree(nodes: FileTreeNode[], depth: number): string {
    if (depth > this.options.maxDepth) return '';
    const lines: string[] = [];
    for (const node of nodes) {
      const prefix = '  '.repeat(depth);
      const icon = node.type === 'directory' ? '📁' : '📄';
      lines.push(`${prefix}${icon} ${node.name}`);
      if (node.children && !this.options.excludePatterns.includes(node.name)) {
        lines.push(this.renderTree(node.children, depth + 1));
      }
    }
    return lines.filter(Boolean).join('\n');
  }

  private inferDescription(file: FileTreeNode): string {
    const parts = file.path.split('/');
    const dir = parts.length > 1 ? parts[parts.length - 2] : 'root';
    const type = classifyFile(file.path);
    return `${type} file in ${dir}`;
  }

  private detectEntryPoints(modules: ModuleInfo[]): string[] {
    const entryPatterns = [
      /^src\/index\.[jt]sx?$/,
      /^src\/main\.[jt]sx?$/,
      /^src\/app\.[jt]sx?$/,
      /^main\.go$/,
      /^cmd\//,
      /^src\/main\.rs$/,
      /^src\/main\/java\//,
      /^manage\.py$/,
      /^app\.py$/,
    ];
    return modules
      .filter((m) => entryPatterns.some((p) => p.test(m.path)))
      .map((m) => m.path);
  }

  private detectDependencies(files: FileTreeNode[]): DependencyInfo[] {
    // In a real implementation, this would parse package.json, pom.xml, go.mod, etc.
    // For the MVP, return an empty array — the adapter layer provides dependency info.
    return [];
  }
}

// ─── Impact Analysis ────────────────────────────────────────────────────────

export interface ImpactAnalysisResult {
  primaryFiles: string[];
  testFiles: string[];
  configFiles: string[];
  relatedModules: string[];
  impactScore: number;
  reasoning: string;
}

export function analyzeImpact(
  repoMap: RepoMap,
  changeDescription: string,
  keywords: string[]
): ImpactAnalysisResult {
  const primaryFiles: string[] = [];
  const testFiles: string[] = [];
  const configFiles: string[] = [];
  const relatedModules: string[] = [];

  const lowerKeywords = keywords.map((k) => k.toLowerCase());

  for (const mod of repoMap.modules) {
    const pathLower = mod.path.toLowerCase();
    const matched = lowerKeywords.some((k) => pathLower.includes(k));

    if (matched) {
      switch (mod.type) {
        case 'source':
          primaryFiles.push(mod.path);
          break;
        case 'test':
          testFiles.push(mod.path);
          break;
        case 'config':
          configFiles.push(mod.path);
          break;
      }
      if (mod.path.includes('/')) {
        const modulePath = mod.path.substring(0, mod.path.lastIndexOf('/'));
        if (!relatedModules.includes(modulePath)) {
          relatedModules.push(modulePath);
        }
      }
    }
  }

  const impactScore = Math.min(
    1.0,
    (primaryFiles.length * 0.3 + testFiles.length * 0.1 + configFiles.length * 0.2) / 10
  );

  return {
    primaryFiles,
    testFiles,
    configFiles,
    relatedModules,
    impactScore,
    reasoning: `Found ${primaryFiles.length} source files, ${testFiles.length} test files, and ${configFiles.length} config files matching keywords: ${keywords.join(', ')}`,
  };
}
