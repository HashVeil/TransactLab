import {
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

import type {
  Conflict,
} from '../../types/serializability.types';

type ConflictListProps = {
  conflicts: Conflict[];
};

const conflictLabels = {
  RW: 'Read-Write Conflict',
  WR: 'Write-Read Conflict',
  WW: 'Write-Write Conflict',
};

const conflictOperations = {
  RW: ['READ', 'WRITE'],
  WR: ['WRITE', 'READ'],
  WW: ['WRITE', 'WRITE'],
} as const;

const conflictColors = {
  RW: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  WR: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  WW: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
};

export default function ConflictList({
  conflicts,
}: ConflictListProps) {

  return (
    <section className="overflow-hidden rounded-xl border border-[var(--border)]">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">

        <h2 className="text-lg font-semibold tracking-tight">
          Detected Conflicts
        </h2>

        <p className="text-xs opacity-60">
          {conflicts.length}{' '}
          {conflicts.length === 1 ? 'conflict' : 'conflicts'} found
        </p>

      </div>

      {/* Empty State */}
      {conflicts.length === 0 ? (

        <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">

          <CheckCircle2 className="h-8 w-8 text-emerald-500" />

          <p className="font-medium text-emerald-600 dark:text-emerald-400">
            No conflicts detected
          </p>

          <p className="max-w-sm text-sm opacity-60">
            There are no conflicting operations between transactions.
          </p>

        </div>

      ) : (

        <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">

          {conflicts.map((conflict) => (

            <div
              key={conflict.id}
              className="space-y-4 px-5 py-4 transition-colors duration-150 hover:bg-slate-500/5"
            >

              {/* Conflict Information */}
              <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex items-center gap-3">

                  {/* Conflict Type */}
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${conflictColors[conflict.type]}`}
                  >
                    {conflict.type}
                  </span>

                  <div className="space-y-1">

                    <h3 className="text-sm font-semibold">
                      {conflictLabels[conflict.type]}
                    </h3>

                    <p className="text-xs opacity-60">
                      Data item:{' '}
                      <span className="font-mono font-medium">
                        {conflict.variable}
                      </span>
                    </p>

                  </div>

                </div>

                {/* Transaction Dependency */}
                <div className="flex items-center gap-2">

                  <span className="text-xs opacity-50">
                    Dependency
                  </span>

                  <span className="font-mono text-sm font-medium">
                    {conflict.fromTransactionId}
                    {' → '}
                    {conflict.toTransactionId}
                  </span>

                </div>

              </div>

              {/* Conflicting Operations */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6 sm:pl-12">

                {/* Earlier Operation */}
                <div className="min-w-0 space-y-1">

                  <p className="text-xs opacity-50">
                    Step {conflict.earlierPosition + 1}
                  </p>

                  <p className="break-words font-mono text-sm font-medium">
                    {conflict.fromTransactionId}{' '}
                    {conflictOperations[conflict.type][0]}
                    ({conflict.variable})
                  </p>

                </div>

                {/* Direction Arrow */}
                <ArrowRight
                  className="h-4 w-4 shrink-0 rotate-90 opacity-40 sm:rotate-0"
                />

                {/* Later Operation */}
                <div className="min-w-0 space-y-1">

                  <p className="text-xs opacity-50">
                    Step {conflict.laterPosition + 1}
                  </p>

                  <p className="break-words font-mono text-sm font-medium">
                    {conflict.toTransactionId}{' '}
                    {conflictOperations[conflict.type][1]}
                    ({conflict.variable})
                  </p>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </section>
  );
}