import { useEffect, useMemo } from 'react';

import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  useNodesState,
  type Node,
} from '@xyflow/react';

import {
  Network,
  Move,
} from 'lucide-react';

import '@xyflow/react/dist/style.css';

import type {
  PrecedenceGraph as PrecedenceGraphData,
  CycleDetectionResult,
} from '../../types/serializability.types';

import DependencyEdge, {
  type DependencyEdgeType,
} from './DependencyEdge';

type PrecedenceGraphProps = {
  graph: PrecedenceGraphData;
  cycleResult: CycleDetectionResult;
};

const edgeTypes = {
  dependency: DependencyEdge,
};

// Graph color configuration
const graphColors = {
  transaction: '#818cf8',
  cycle: '#fb7185',
};

// Calculate initial node positions
function getNodePosition(
  index: number,
  totalNodes: number
): { x: number; y: number } {

  if (totalNodes <= 1) {
    return { x: 0, y: 0 };
  }

  // Horizontal layout for two transactions
  if (totalNodes === 2) {
    return {
      x: index === 0 ? -150 : 150,
      y: 0,
    };
  }

  // Circular layout for larger graphs
  const radius = Math.max(150, totalNodes * 30);

  const angle =
    (2 * Math.PI * index) / totalNodes - Math.PI / 2;

  return {
    x: radius * Math.cos(angle),
    y: radius * Math.sin(angle),
  };
}

export default function PrecedenceGraph({
  graph,
  cycleResult,
}: PrecedenceGraphProps) {

  // Generate transaction nodes
  const initialNodes = useMemo<Node[]>(() => {

    const cycleNodes = new Set(cycleResult.cycle);

    return graph.nodes.map((transactionId, index) => {

      const isInCycle = cycleNodes.has(transactionId);

      const color = isInCycle
        ? graphColors.cycle
        : graphColors.transaction;

      return {
        id: transactionId,

        data: {
          label: transactionId,
        },

        position: getNodePosition(
          index,
          graph.nodes.length
        ),

        style: {
          width: 80,
          height: 80,

          borderRadius: '50%',

          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',

          fontWeight: 600,
          fontSize: 16,

          fontFamily: 'monospace',

          background: `color-mix(
            in srgb,
            ${color} 12%,
            var(--card)
          )`,

          border: `1.5px solid ${color}`,

          color: 'var(--foreground)',

          boxShadow: `0 0 0 6px ${color}0d`,
        },
      };
    });

  }, [graph.nodes, cycleResult.cycle]);

  // Identify dependencies belonging to the detected cycle
  const cycleEdges = useMemo(() => {

    const edges = new Set<string>();
    const cycle = cycleResult.cycle;

    for (let i = 0; i < cycle.length - 1; i++) {

      const from = cycle[i];
      const to = cycle[i + 1];

      edges.add(JSON.stringify([from, to]));
    }

    return edges;

  }, [cycleResult.cycle]);

  // Store all directed dependency pairs
  const dependencyPairs = useMemo(() => {

    return new Set(
      graph.edges.map((edge) =>
        JSON.stringify([edge.from, edge.to])
      )
    );

  }, [graph.edges]);

  // Generate custom dependency edges
  const edges = useMemo<DependencyEdgeType[]>(() => {

    return graph.edges.map((edge) => {

      const edgeId = JSON.stringify([
        edge.from,
        edge.to,
      ]);

      const isInCycle = cycleEdges.has(edgeId);

      const isBidirectional = dependencyPairs.has(
        JSON.stringify([edge.to, edge.from])
      );

      const color = isInCycle
        ? graphColors.cycle
        : graphColors.transaction;

      // Remove duplicate conflict labels
      const label = [
        ...new Set(
          edge.conflicts.map(
            (conflict) =>
              `${conflict.type}(${conflict.variable})`
          )
        ),
      ].join(', ');

      return {
        id: edgeId,

        source: edge.from,
        target: edge.to,

        type: 'dependency',

        label,

        data: {
          isBidirectional,
          isInCycle,
        },

        markerEnd: {
          type: MarkerType.ArrowClosed,
          color,
          width: 18,
          height: 18,
        },

        style: {
          stroke: color,
          strokeWidth: isInCycle ? 2.5 : 1.8,
        },
      };
    });

  }, [graph.edges, cycleEdges, dependencyPairs]);

  // Maintain draggable node state
  const [nodes, setNodes, onNodesChange] =
    useNodesState(initialNodes);

  // Synchronize nodes when analysis changes
  useEffect(() => {

    setNodes(initialNodes);

  }, [initialNodes, setNodes]);

  return (
    <section className="space-y-4">

      {/* Graph heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="space-y-1">

          <h2 className="text-lg font-semibold tracking-tight">
            Precedence Graph
          </h2>

          <p className="text-xs opacity-60">
            Explore transaction dependencies
          </p>

        </div>

        <p className="text-xs tabular-nums opacity-60">
          {graph.nodes.length}{' '}
          {graph.nodes.length === 1 ? 'node' : 'nodes'}
          {' · '}
          {graph.edges.length}{' '}
          {graph.edges.length === 1 ? 'edge' : 'edges'}
        </p>

      </div>

      {/* Empty graph state */}
      {graph.nodes.length === 0 ? (

        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-[var(--border)] px-6 text-center">

          <Network className="h-10 w-10 opacity-30" />

          <p className="font-medium">
            No transactions to visualize
          </p>

          <p className="max-w-sm text-sm opacity-60">
            Generate a schedule to view transaction
            dependencies.
          </p>

        </div>

      ) : (

        <>

          {/* Graph canvas */}
          <div
            className="
              h-[420px]
              w-full
              overflow-hidden
              rounded-xl
              border
              border-[var(--border)]
              bg-[var(--background)]
              lg:h-[480px]
              [&_.react-flow__handle]:opacity-0
              [&_.react-flow__handle]:pointer-events-none
              [&_.react-flow__controls]:overflow-hidden
              [&_.react-flow__controls]:rounded-lg
              [&_.react-flow__controls]:border
              [&_.react-flow__controls]:border-[var(--border)]
              [&_.react-flow__controls]:shadow-none
              [&_.react-flow__controls-button]:border-[var(--border)]
              [&_.react-flow__controls-button]:bg-[var(--card)]
              [&_.react-flow__controls-button]:fill-[var(--foreground)]
              [&_.react-flow__controls-button:hover]:bg-[var(--muted)]
            "
          >

            <ReactFlow
              nodes={nodes}
              edges={edges}
              edgeTypes={edgeTypes}
              onNodesChange={onNodesChange}
              nodesDraggable
              nodesConnectable={false}
              elementsSelectable
              deleteKeyCode={null}
              fitView
              fitViewOptions={{
                padding: 0.3,
                maxZoom: 1.2,
              }}
              minZoom={0.2}
              maxZoom={2}
            >

              <Background
                variant={BackgroundVariant.Dots}
                gap={20}
                size={1}
                color="var(--border)"
              />

              <Controls
                position="bottom-left"
                showInteractive={false}
              />

            </ReactFlow>

          </div>

          {/* Graph legend */}
          <div className="flex flex-wrap items-center justify-between gap-3">

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">

              {/* Normal transaction */}
              <div className="flex items-center gap-2">

                <span className="h-2.5 w-2.5 rounded-full bg-indigo-400" />

                <span className="text-xs opacity-70">
                  Transaction
                </span>

              </div>

              {/* Cyclic transaction */}
              <div className="flex items-center gap-2">

                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />

                <span className="text-xs opacity-70">
                  Detected cycle
                </span>

              </div>

            </div>

            {/* Interaction hint */}
            <div className="flex items-center gap-2 opacity-50">

              <Move className="h-3.5 w-3.5" />

              <span className="text-xs">
                Drag nodes · Scroll to zoom
              </span>

            </div>

          </div>

        </>

      )}

    </section>
  );
}