import type { Conflict } from '../../types/serializability.types';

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
  WW: 'bg-red-500/10 text-red-600 dark:text-red-400',
};

export default function ConflictList({
  conflicts,
}: ConflictListProps) {
  return (
    <div className="space-y-4 rounded-xl border p-4">

      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">
          Detected Conflicts
        </h2>

        <p className="text-sm opacity-70">
          {conflicts.length}{' '}
          {conflicts.length === 1 ? 'conflict' : 'conflicts'} found
        </p>
      </div>

      {/* Empty State */}
      {conflicts.length === 0 ? (
        <div className="rounded-lg border border-dashed p-6 text-center">
          <p className="font-medium text-green-600 dark:text-green-400">
            No conflicts detected
          </p>

          <p className="mt-2 text-sm opacity-70">
            There are no conflicting operations between transactions.
          </p>
        </div>
      ) : (
        <div className="space-y-3">

          {/* Conflict Cards */}
          {conflicts.map((conflict) => (
            <div
              key={conflict.id}
              className="space-y-3 rounded-lg border p-4"
            >

              {/* Conflict Type */}
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold">
                  {conflictLabels[conflict.type]}
                </h3>

                <span
                  className={`rounded-md px-2 py-1 text-xs font-semibold
                    ${conflictColors[conflict.type]}`}
                >
                  {conflict.type}
                </span>
              </div>

              {/* Conflicting Variable */}
              <p className="text-sm opacity-70">
                Data item: {conflict.variable}
              </p>

              {/* Conflicting Operations */}
              <div className="flex flex-col items-center gap-3 sm:flex-row">

                {/* Earlier Operation */}
                <div className="w-full flex-1 rounded-lg border p-3 text-center">
                  <p className="text-xs opacity-60">
                    Step {conflict.earlierPosition + 1}
                  </p>

                  <p className="mt-1 font-mono font-medium">
                    {conflict.fromTransactionId}{' '}
                    {conflictOperations[conflict.type][0]}
                    ({conflict.variable})
                  </p>
                </div>

                {/* Direction Arrow */}
                <span className="text-xl opacity-60">
                  <span className="sm:hidden">↓</span>
                  <span className="hidden sm:inline">→</span>
                </span>

                {/* Later Operation */}
                <div className="w-full flex-1 rounded-lg border p-3 text-center">
                  <p className="text-xs opacity-60">
                    Step {conflict.laterPosition + 1}
                  </p>

                  <p className="mt-1 font-mono font-medium">
                    {conflict.toTransactionId}{' '}
                    {conflictOperations[conflict.type][1]}
                    ({conflict.variable})
                  </p>
                </div>
              </div>

              {/* Transaction Dependency */}
              <div className="flex items-center justify-between border-t pt-3">
                <span className="text-sm opacity-70">
                  Dependency
                </span>

                <span className="font-mono font-semibold">
                  {conflict.fromTransactionId}
                  {' → '}
                  {conflict.toTransactionId}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}