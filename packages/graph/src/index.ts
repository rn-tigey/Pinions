// ============================================================================
// Pinions Graph — Service & Dependency Graph Engine
// ============================================================================

import type { ServiceNode, ServiceEdge, ServiceGraph, RepoId } from '@pinions/task-model';

// ─── Graph Operations ───────────────────────────────────────────────────────

export class DependencyGraph {
  private nodes = new Map<string, ServiceNode>();
  private edges: ServiceEdge[] = [];
  private adjacencyList = new Map<string, Set<string>>();
  private reverseAdjacencyList = new Map<string, Set<string>>();

  constructor(graph?: ServiceGraph) {
    if (graph) {
      for (const node of graph.nodes) {
        this.addNode(node);
      }
      for (const edge of graph.edges) {
        this.addEdge(edge);
      }
    }
  }

  addNode(node: ServiceNode): void {
    this.nodes.set(node.id, node);
    if (!this.adjacencyList.has(node.id)) {
      this.adjacencyList.set(node.id, new Set());
    }
    if (!this.reverseAdjacencyList.has(node.id)) {
      this.reverseAdjacencyList.set(node.id, new Set());
    }
  }

  addEdge(edge: ServiceEdge): void {
    this.edges.push(edge);
    this.adjacencyList.get(edge.from)?.add(edge.to);
    this.reverseAdjacencyList.get(edge.to)?.add(edge.from);
  }

  getNode(id: string): ServiceNode | undefined {
    return this.nodes.get(id);
  }

  getNodesByRepo(repoId: RepoId): ServiceNode[] {
    return Array.from(this.nodes.values()).filter((n) => n.repoId === repoId);
  }

  getNodesByTeam(team: string): ServiceNode[] {
    return Array.from(this.nodes.values()).filter((n) => n.team === team);
  }

  /** Get all direct dependencies of a node */
  getDependencies(nodeId: string): ServiceNode[] {
    const deps = this.adjacencyList.get(nodeId);
    if (!deps) return [];
    return Array.from(deps).map((id) => this.nodes.get(id)!).filter(Boolean);
  }

  /** Get all direct dependents (things that depend on this node) */
  getDependents(nodeId: string): ServiceNode[] {
    const deps = this.reverseAdjacencyList.get(nodeId);
    if (!deps) return [];
    return Array.from(deps).map((id) => this.nodes.get(id)!).filter(Boolean);
  }

  /** Get transitive closure of dependencies (BFS) */
  getTransitiveDependencies(nodeId: string, maxDepth = 10): ServiceNode[] {
    const visited = new Set<string>();
    const queue: { id: string; depth: number }[] = [{ id: nodeId, depth: 0 }];
    const result: ServiceNode[] = [];

    while (queue.length > 0) {
      const { id, depth } = queue.shift()!;
      if (visited.has(id) || depth > maxDepth) continue;
      visited.add(id);

      if (id !== nodeId) {
        const node = this.nodes.get(id);
        if (node) result.push(node);
      }

      const deps = this.adjacencyList.get(id);
      if (deps) {
        for (const dep of deps) {
          if (!visited.has(dep)) {
            queue.push({ id: dep, depth: depth + 1 });
          }
        }
      }
    }

    return result;
  }

  /** Get transitive dependents (BFS) */
  getTransitiveDependents(nodeId: string, maxDepth = 10): ServiceNode[] {
    const visited = new Set<string>();
    const queue: { id: string; depth: number }[] = [{ id: nodeId, depth: 0 }];
    const result: ServiceNode[] = [];

    while (queue.length > 0) {
      const { id, depth } = queue.shift()!;
      if (visited.has(id) || depth > maxDepth) continue;
      visited.add(id);

      if (id !== nodeId) {
        const node = this.nodes.get(id);
        if (node) result.push(node);
      }

      const deps = this.reverseAdjacencyList.get(id);
      if (deps) {
        for (const dep of deps) {
          if (!visited.has(dep)) {
            queue.push({ id: dep, depth: depth + 1 });
          }
        }
      }
    }

    return result;
  }

  /** Find impact radius: nodes affected by changes to a given node */
  getImpactRadius(nodeId: string): ImpactReport {
    const directDeps = this.getDependents(nodeId);
    const transitiveDeps = this.getTransitiveDependents(nodeId);
    const affectedRepos = new Set(transitiveDeps.map((n) => n.repoId));
    const affectedTeams = new Set(transitiveDeps.map((n) => n.team));

    return {
      sourceNode: this.nodes.get(nodeId)!,
      directlyAffected: directDeps,
      transitivelyAffected: transitiveDeps,
      affectedRepos: Array.from(affectedRepos),
      affectedTeams: Array.from(affectedTeams),
      riskScore: this.calculateRiskScore(transitiveDeps.length, affectedTeams.size),
    };
  }

  /** Detect circular dependencies */
  detectCycles(): string[][] {
    const cycles: string[][] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    const path: string[] = [];

    const dfs = (nodeId: string): void => {
      visited.add(nodeId);
      recursionStack.add(nodeId);
      path.push(nodeId);

      const deps = this.adjacencyList.get(nodeId);
      if (deps) {
        for (const dep of deps) {
          if (!visited.has(dep)) {
            dfs(dep);
          } else if (recursionStack.has(dep)) {
            const cycleStart = path.indexOf(dep);
            cycles.push(path.slice(cycleStart));
          }
        }
      }

      path.pop();
      recursionStack.delete(nodeId);
    };

    for (const nodeId of this.nodes.keys()) {
      if (!visited.has(nodeId)) {
        dfs(nodeId);
      }
    }

    return cycles;
  }

  /** Export as ServiceGraph */
  toGraph(): ServiceGraph {
    return {
      nodes: Array.from(this.nodes.values()),
      edges: [...this.edges],
      lastUpdated: new Date().toISOString(),
    };
  }

  /** Get edges between two nodes */
  getEdges(from: string, to: string): ServiceEdge[] {
    return this.edges.filter((e) => e.from === from && e.to === to);
  }

  /** Get all edges for a node (incoming + outgoing) */
  getAllEdges(nodeId: string): ServiceEdge[] {
    return this.edges.filter((e) => e.from === nodeId || e.to === nodeId);
  }

  get nodeCount(): number {
    return this.nodes.size;
  }

  get edgeCount(): number {
    return this.edges.length;
  }

  private calculateRiskScore(affectedCount: number, teamCount: number): number {
    // Simple risk score: more affected services and more teams = higher risk
    return Math.min(1.0, (affectedCount * 0.1 + teamCount * 0.15));
  }
}

// ─── Impact Report ──────────────────────────────────────────────────────────

export interface ImpactReport {
  sourceNode: ServiceNode;
  directlyAffected: ServiceNode[];
  transitivelyAffected: ServiceNode[];
  affectedRepos: RepoId[];
  affectedTeams: string[];
  riskScore: number;
}

// ─── Graph Visualization ────────────────────────────────────────────────────

export function renderGraphAsMermaid(graph: ServiceGraph): string {
  const lines: string[] = ['graph TD'];

  for (const node of graph.nodes) {
    const shape = node.type === 'database' ? `[(${node.name})]` : `[${node.name}]`;
    lines.push(`  ${node.id}${shape}`);
  }

  for (const edge of graph.edges) {
    const label = edge.type.replace('_', ' ');
    lines.push(`  ${edge.from} -->|${label}| ${edge.to}`);
  }

  return lines.join('\n');
}

// ─── Repo Ownership Map ────────────────────────────────────────────────────

export interface RepoOwnershipEntry {
  repoId: RepoId;
  repoName: string;
  team: string;
  owners: string[];
  reviewers: string[];
  services: string[];
}

export class RepoOwnershipMap {
  private entries = new Map<RepoId, RepoOwnershipEntry>();

  add(entry: RepoOwnershipEntry): void {
    this.entries.set(entry.repoId, entry);
  }

  get(repoId: RepoId): RepoOwnershipEntry | undefined {
    return this.entries.get(repoId);
  }

  getByTeam(team: string): RepoOwnershipEntry[] {
    return Array.from(this.entries.values()).filter((e) => e.team === team);
  }

  getReviewersForRepo(repoId: RepoId): string[] {
    return this.entries.get(repoId)?.reviewers ?? [];
  }

  getTeamsForRepos(repoIds: RepoId[]): string[] {
    const teams = new Set<string>();
    for (const id of repoIds) {
      const entry = this.entries.get(id);
      if (entry) teams.add(entry.team);
    }
    return Array.from(teams);
  }

  listAll(): RepoOwnershipEntry[] {
    return Array.from(this.entries.values());
  }
}
