
import type { PrecedenceGraph } from './precedenceGraph';

export type CycleDetectionResult = {
  hasCycle: boolean;
  cycle: string[];
};

export function detectCycle(
  graph: PrecedenceGraph
): CycleDetectionResult {

  const adjacencyList = new Map<string, string[]>();

  // Initialize every node
  for (const node of graph.nodes) {
    adjacencyList.set(node, []);
  }

  // Build adjacency list from graph edges
  for (const edge of graph.edges) {
    adjacencyList.get(edge.from)?.push(edge.to);
  }

  const visited = new Set<string>();
  const recursionStack = new Set<string>();
  const parent = new Map<string, string>();

  function dfs(node: string): string[] | null {

    visited.add(node);
    recursionStack.add(node);

    for (const neighbour of adjacencyList.get(node) ?? []) {

      if (!visited.has(neighbour)) {
        parent.set(neighbour, node);

        const result = dfs(neighbour);

        if (result !== null) {
          return result;
        }
      }

      else if (recursionStack.has(neighbour)) {

        const cycle = [neighbour];
        let current = node;

        while (current !== neighbour) {
          cycle.push(current);
          current = parent.get(current)!;
        }

        cycle.push(neighbour);

        return cycle.reverse();
      }
    }

    recursionStack.delete(node);
    return null;
  }

  // Check all disconnected components
  for (const node of graph.nodes) {

    if (!visited.has(node)) {
      const result = dfs(node);

      if (result !== null) {
        return {
          hasCycle: true,
          cycle: result,
        };
      }
    }
  }

  return {
    hasCycle: false,
    cycle: [],
  };
}
