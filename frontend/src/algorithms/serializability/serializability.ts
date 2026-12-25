
import type { Operation } from '../../types/transaction.types';

import {
  detectConflicts,
  type Conflict,
} from './conflictDetection';

import {
  buildPrecedenceGraph,
  type PrecedenceGraph,
} from './precedenceGraph';

import {
  detectCycle,
  type CycleDetectionResult,
} from './cycleDetection';

export type SerializabilityAnalysisResult = {
  conflicts: Conflict[];
  graph: PrecedenceGraph;
  cycleResult: CycleDetectionResult;
  isSerializable: boolean;
  serialOrder: string[] | null;
};

export function analyzeSerializability(
  operations: Operation[]
): SerializabilityAnalysisResult {

  // Step 1: Detect conflicts
  const conflicts = detectConflicts(operations);

  // Step 2: Get unique transaction IDs
  const transactionIds = [
    ...new Set(operations.map(operation => operation.transactionId)),
  ];

  // Step 3: Build precedence graph
  const graph = buildPrecedenceGraph(
    transactionIds,
    conflicts
  );

  // Step 4: Detect cycle
  const cycleResult = detectCycle(graph);

  // Step 5: Determine serializability
  const isSerializable = !cycleResult.hasCycle;

  // Step 6: Generate equivalent serial order
  const serialOrder = isSerializable
    ? getTopologicalOrder(graph)
    : null;

  return {
    conflicts,
    graph,
    cycleResult,
    isSerializable,
    serialOrder,
  };
}

// Generate a topological ordering using Kahn's algorithm
function getTopologicalOrder(
  graph: PrecedenceGraph
): string[] {

  const inDegree = new Map<string, number>();
  const adjacencyList = new Map<string, string[]>();

  // Initialize nodes
  for (const node of graph.nodes) {
    inDegree.set(node, 0);
    adjacencyList.set(node, []);
  }

  // Build adjacency list and calculate indegrees
  for (const edge of graph.edges) {
    adjacencyList.get(edge.from)?.push(edge.to);

    inDegree.set(
      edge.to,
      (inDegree.get(edge.to) ?? 0) + 1
    );
  }

  const queue: string[] = [];

  // Find nodes with zero indegree
  for (const node of graph.nodes) {
    if (inDegree.get(node) === 0) {
      queue.push(node);
    }
  }

  const order: string[] = [];

  // Process nodes
  while (queue.length > 0) {

    const node = queue.shift()!;

    order.push(node);

    for (const neighbour of adjacencyList.get(node) ?? []) {

      const newDegree = (inDegree.get(neighbour) ?? 0) - 1;

      inDegree.set(neighbour, newDegree);

      if (newDegree === 0) {
        queue.push(neighbour);
      }
    }
  }

  return order;
}
