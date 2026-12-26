import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  ChevronDown,
  Info,
} from 'lucide-react';

import type {
  SerializabilityAnalysisResult,
} from '../../types/serializability.types';

type SerializabilityResultProps = {
  analysis: SerializabilityAnalysisResult;
};

export default function SerializabilityResult({
  analysis,
}: SerializabilityResultProps) {

  const {
    isSerializable,
    serialOrder,
    cycleResult,
    conflicts,
    graph,
  } = analysis;

  // Verdict configuration
  const VerdictIcon = isSerializable
    ? CheckCircle2
    : XCircle;

  const verdictTitle = isSerializable
    ? 'Conflict Serializable'
    : 'Not Conflict Serializable';

  const verdictDescription = isSerializable
    ? 'The precedence graph is acyclic. The schedule is conflict equivalent to a serial schedule.'
    : 'The precedence graph contains a cycle. The schedule is not conflict equivalent to any serial schedule.';

  const verdictColor = isSerializable
    ? 'text-emerald-600 dark:text-emerald-400'
    : 'text-rose-600 dark:text-rose-400';

  // Analysis statistics
  const statistics = [
    {
      label: 'Transactions',
      value: graph.nodes.length,
    },
    {
      label: 'Conflicts',
      value: conflicts.length,
    },
    {
      label: 'Dependencies',
      value: graph.edges.length,
    },
    {
      label: 'Cycle Detected',
      value: cycleResult.hasCycle ? 'Yes' : 'No',
      color: cycleResult.hasCycle
        ? 'text-rose-600 dark:text-rose-400'
        : 'text-emerald-600 dark:text-emerald-400',
    },
  ];

  // Select the sequence to visualize
  const sequence = isSerializable
    ? serialOrder ?? []
    : cycleResult.cycle;

  const sequenceTitle = isSerializable
    ? 'Equivalent Serial Order'
    : 'Detected Cycle';

  const sequenceDescription = isSerializable
    ? 'One valid serial execution order that preserves the conflicting operation dependencies.'
    : 'The following circular dependency prevents the transactions from being arranged into a conflict-equivalent serial order.';

  const sequenceContainerColor = isSerializable
    ? 'border-emerald-500/20 bg-emerald-500/5'
    : 'border-rose-500/20 bg-rose-500/5';

  return (
    <section className="space-y-6">

      {/* Analysis verdict */}
      <div className="space-y-3">

        <p className="text-xs font-medium uppercase tracking-widest opacity-50">
          Analysis Result
        </p>

        <div className="flex items-center gap-3">

          <VerdictIcon
            className={`h-7 w-7 shrink-0 ${verdictColor}`}
          />

          <h2
            className={`text-2xl font-semibold tracking-tight ${verdictColor}`}
          >
            {verdictTitle}
          </h2>

        </div>

        <p className="max-w-2xl text-sm leading-relaxed opacity-70">
          {verdictDescription}
        </p>

      </div>

      {/* Analysis statistics */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-[var(--border)] py-5 sm:grid-cols-4">

        {statistics.map((statistic) => (

          <div
            key={statistic.label}
            className="space-y-1"
          >

            <p className="text-xs font-medium opacity-60">
              {statistic.label}
            </p>

            <p
              className={`text-3xl font-semibold tracking-tight tabular-nums ${statistic.color ?? ''}`}
            >
              {statistic.value}
            </p>

          </div>

        ))}

      </div>

      {/* Transaction sequence */}
      <div className="space-y-3">

        <h3 className="text-sm font-medium">
          {sequenceTitle}
        </h3>

        {sequence.length > 0 ? (

          <div
            className={`flex flex-wrap items-center gap-3 rounded-lg border px-5 py-4 ${sequenceContainerColor}`}
          >

            {sequence.map((transactionId, index) => (

              <div
                key={`${transactionId}-${index}`}
                className="flex items-center gap-3"
              >

                {index > 0 && (
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 ${verdictColor}`}
                  />
                )}

                <span
                  className={`font-mono text-base font-semibold ${verdictColor}`}
                >
                  {transactionId}
                </span>

              </div>

            ))}

          </div>

        ) : (

          <p className="text-sm opacity-60">
            No transaction sequence available.
          </p>

        )}

        <p className="text-xs leading-relaxed opacity-60">
          {sequenceDescription}
        </p>

      </div>

      {/* Collapsible educational explanation */}
      <details className="group">

        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md py-2 text-sm opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 [&::-webkit-details-marker]:hidden">

          <Info className="h-4 w-4 shrink-0" />

          <span>Why this result?</span>

          <ChevronDown
            className="ml-auto h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180"
          />

        </summary>

        <p className="max-w-2xl pb-2 pl-6 pt-2 text-sm leading-relaxed opacity-70">

          {isSerializable
            ? 'A schedule is conflict serializable if and only if its precedence graph contains no directed cycle. A topological ordering of its transactions produces an equivalent serial schedule.'
            : 'A directed cycle represents circular dependencies between transactions. These dependencies cannot all be satisfied by any serial execution order.'}

        </p>

      </details>

    </section>
  );
}