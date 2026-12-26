import {
  BaseEdge,
  EdgeLabelRenderer,
  useInternalNode,
  type Edge,
  type EdgeProps,
} from '@xyflow/react';

export type DependencyEdgeData = {
  isBidirectional: boolean;
  isInCycle: boolean;
};

export type DependencyEdgeType = Edge<
  DependencyEdgeData,
  'dependency'
>;

type Point = {
  x: number;
  y: number;
};

// Calculate the center of a transaction node
function getNodeCenter(
  node: NonNullable<ReturnType<typeof useInternalNode>>
): Point {

  const width = node.measured.width ?? 80;
  const height = node.measured.height ?? 80;

  return {
    x: node.internals.positionAbsolute.x + width / 2,
    y: node.internals.positionAbsolute.y + height / 2,
  };
}

// Calculate the radius of a transaction node
function getNodeRadius(
  node: NonNullable<ReturnType<typeof useInternalNode>>
): number {

  const width = node.measured.width ?? 80;
  const height = node.measured.height ?? 80;

  return Math.min(width, height) / 2;
}

// Find the intersection point on the node boundary
function getBoundaryPoint(
  center: Point,
  toward: Point,
  radius: number
): Point {

  const dx = toward.x - center.x;
  const dy = toward.y - center.y;

  const distance = Math.hypot(dx, dy);

  if (distance === 0) {
    return center;
  }

  return {
    x: center.x + (dx / distance) * radius,
    y: center.y + (dy / distance) * radius,
  };
}

type EdgeGeometry = {
  path: string;
  labelX: number;
  labelY: number;
};

// Calculate edge path and label position
function getEdgeGeometry(
  sourceCenter: Point,
  targetCenter: Point,
  sourceRadius: number,
  targetRadius: number,
  isBidirectional: boolean
): EdgeGeometry | null {

  const dx = targetCenter.x - sourceCenter.x;
  const dy = targetCenter.y - sourceCenter.y;

  const distance = Math.hypot(dx, dy);

  if (distance <= sourceRadius + targetRadius) {
    return null;
  }

  const midpoint = {
    x: (sourceCenter.x + targetCenter.x) / 2,
    y: (sourceCenter.y + targetCenter.y) / 2,
  };

  const curvature = isBidirectional ? 70 : 0;

  const controlPoint = {
    x: midpoint.x - (dy / distance) * curvature,
    y: midpoint.y + (dx / distance) * curvature,
  };

  const start = getBoundaryPoint(
    sourceCenter,
    controlPoint,
    sourceRadius
  );

  const end = getBoundaryPoint(
    targetCenter,
    controlPoint,
    targetRadius
  );

  const path = isBidirectional
    ? `M ${start.x} ${start.y}
       Q ${controlPoint.x} ${controlPoint.y}
       ${end.x} ${end.y}`
    : `M ${start.x} ${start.y}
       L ${end.x} ${end.y}`;

  const labelX =
    (start.x + 2 * controlPoint.x + end.x) / 4;

  const labelY =
    (start.y + 2 * controlPoint.y + end.y) / 4;

  return {
    path,
    labelX,
    labelY,
  };
}

export default function DependencyEdge({
  id,
  source,
  target,
  data,
  label,
  markerEnd,
  style,
  selected,
}: EdgeProps<DependencyEdgeType>) {

  // Access the current node positions
  const sourceNode = useInternalNode(source);
  const targetNode = useInternalNode(target);

  if (!sourceNode || !targetNode) {
    return null;
  }

  // Calculate the current edge geometry
  const geometry = getEdgeGeometry(
    getNodeCenter(sourceNode),
    getNodeCenter(targetNode),
    getNodeRadius(sourceNode),
    getNodeRadius(targetNode),
    data?.isBidirectional ?? false
  );

  if (!geometry) {
    return null;
  }

  const isInCycle = data?.isInCycle ?? false;

  // Use the color supplied by PrecedenceGraph
  const color = style?.stroke ?? (
    isInCycle ? '#fb7185' : '#818cf8'
  );

  const strokeWidth = selected
    ? 3.5
    : isInCycle
      ? 2.5
      : 1.8;

  return (
    <>

      {/* Dependency path */}
      <BaseEdge
        id={id}
        path={geometry.path}
        markerEnd={markerEnd}
        interactionWidth={20}
        style={{
          ...style,
          stroke: color,
          strokeWidth,
          strokeLinecap: 'round',
          transition: 'stroke-width 150ms ease',
        }}
      />

      {/* Conflict label */}
      {label != null && (

        <EdgeLabelRenderer>

          <div
            className={`
              nodrag
              nopan
              absolute
              whitespace-nowrap
              rounded-md
              px-2.5
              py-1.5
              font-mono
              text-xs
              font-medium
              ${
                isInCycle
                  ? 'text-rose-600 dark:text-rose-300'
                  : 'text-indigo-600 dark:text-indigo-300'
              }
            `}
            style={{
              transform: `
                translate(-50%, -50%)
                translate(
                  ${geometry.labelX}px,
                  ${geometry.labelY}px
                )
              `,

              background: `color-mix(
                in srgb,
                ${color} 10%,
                var(--card)
              )`,

              pointerEvents: 'none',

              boxShadow: selected
                ? `0 0 0 1px ${color}`
                : 'none',
            }}
          >
            {label}
          </div>

        </EdgeLabelRenderer>

      )}

    </>
  );
}