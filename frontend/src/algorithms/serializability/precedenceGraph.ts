
import type { Conflict } from './conflictDetection';

export type PrecedenceEdge = {
  from: string;
  to: string;
  conflicts: Conflict[];
};

export type PrecedenceGraph = {
  nodes: string[];
  edges: PrecedenceEdge[];
};

export function buildPrecedenceGraph(
  transactionIds: string[],
  conflicts: Conflict[]
): PrecedenceGraph {

  const nodes = [...new Set(transactionIds)];

  const edgeMap = new Map<string, PrecedenceEdge>();

  for (const conflict of conflicts) {
    const from = conflict.fromTransactionId;
    const to = conflict.toTransactionId;

    const edgeId = `${from}-${to}`;

    if (edgeMap.has(edgeId)) {
      edgeMap.get(edgeId)!.conflicts.push(conflict);
    } else {
      edgeMap.set(edgeId, {
        from,
        to,
        conflicts: [conflict],
      });
    }
  }

  return {
    nodes,
    edges: Array.from(edgeMap.values()),
  };
}
