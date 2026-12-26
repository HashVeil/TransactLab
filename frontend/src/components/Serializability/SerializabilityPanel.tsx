import { useMemo } from 'react';

import {
  Network,
  ListOrdered,
  ArrowRight,
} from 'lucide-react';

import type {
  Operation,
} from '../../types/transaction.types';

import {
  analyzeSerializability,
} from '../../algorithms/serializability/serializability';

import SerializabilityResult from './SerializabilityResult';
import PrecedenceGraph from './PrecedenceGraph';
import ConflictList from './ConflictList';

type SerializabilityPanelProps = {
  operations: Operation[];
};

export default function SerializabilityPanel({
  operations,
}: SerializabilityPanelProps) {

  // Analyze the current schedule
  const analysis = useMemo(() => {

    if (operations.length === 0) {
      return null;
    }

    return analyzeSerializability(operations);

  }, [operations]);

  return (
    <section className="mx-auto w-full max-w-7xl space-y-8 pb-8">

      {/* Module heading */}
      <header className="space-y-3">

        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest opacity-50">

          <span>Workbench</span>

          <span>/</span>

          <span>Module 02</span>

        </div>

        <div className="flex items-center gap-3">

          <Network className="h-7 w-7 shrink-0 text-indigo-500 dark:text-indigo-400" />

          <h1 className="text-3xl font-semibold tracking-tight">
            Serializability Analyzer
          </h1>

        </div>

        <p className="max-w-2xl text-sm leading-relaxed opacity-70">
          Analyze transaction dependencies, identify
          conflicting operations, and determine whether
          a schedule is conflict serializable.
        </p>

        {analysis && (

          <div className="flex items-center gap-2 text-xs opacity-60">

            <ListOrdered className="h-4 w-4" />

            <span>
              Analyzing {operations.length}{' '}
              {operations.length === 1
                ? 'operation'
                : 'operations'}
            </span>

          </div>

        )}

      </header>

      <div className="border-t border-[var(--border)]" />

      {/* Analysis workspace */}
      {analysis ? (

        <div className="space-y-8">

          {/* Analysis verdict */}
          <SerializabilityResult
            analysis={analysis}
          />

          <div className="border-t border-[var(--border)]" />

          {/* Main graph visualization */}
          <PrecedenceGraph
            graph={analysis.graph}
            cycleResult={analysis.cycleResult}
          />

          {/* Detailed conflict information */}
          <ConflictList
            conflicts={analysis.conflicts}
          />

        </div>

      ) : (

        /* Empty schedule state */
        <div className="flex min-h-[400px] flex-col items-center justify-center gap-5 px-6 text-center">

          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-500/10">

            <Network className="h-10 w-10 text-indigo-500 dark:text-indigo-400" />

          </div>

          <div className="space-y-2">

            <h2 className="text-xl font-semibold">
              No schedule to analyze
            </h2>

            <p className="max-w-md text-sm leading-relaxed opacity-60">
              Create transactions and generate a schedule
              in the Transaction Simulator to begin
              analyzing serializability.
            </p>

          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs opacity-50">

            <span>Create transactions</span>

            <ArrowRight className="h-3.5 w-3.5" />

            <span>Generate schedule</span>

            <ArrowRight className="h-3.5 w-3.5" />

            <span>Analyze</span>

          </div>

        </div>

      )}

    </section>
  );
}