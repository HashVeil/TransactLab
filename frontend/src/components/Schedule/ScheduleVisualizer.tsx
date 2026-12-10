
import { useCallback, useEffect, useState } from 'react';
import type {
  Operation,
  Transaction,
} from '../../types/transaction.types';
import ScheduleTimeline from './ScheduleTimeline';
import ExecutionControls from './ExecutionControls';
import TransactionStateVisualizer from './TransactionStateVisualizer';
import './Schedule.css';

type ScheduleVisualizerProps = {
  operations: Operation[];
  transactions: Transaction[];
};

function ScheduleVisualizer({
  operations,
  transactions,
}: ScheduleVisualizerProps) {
  const [completedSteps, setCompletedSteps] = useState(0);

  const safeOperations = Array.isArray(operations)
    ? operations
    : [];

  const safeTransactions = Array.isArray(transactions)
    ? transactions
    : [];

  const safeCompletedSteps = Number.isFinite(completedSteps)
    ? Math.min(
        Math.max(Math.trunc(completedSteps), 0),
        safeOperations.length,
      )
    : 0;

  // Reset execution whenever the schedule changes.
  useEffect(() => {
    setCompletedSteps(0);
  }, [operations]);

  const handleNext = useCallback(() => {
    setCompletedSteps((current) =>
      Math.min(current + 1, safeOperations.length),
    );
  }, [safeOperations.length]);

  const handlePrevious = useCallback(() => {
    setCompletedSteps((current) =>
      Math.max(current - 1, 0),
    );
  }, []);

  const handleReset = useCallback(() => {
    setCompletedSteps(0);
  }, []);

  if (safeOperations.length === 0) {
    return (
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">
          Schedule Visualizer
        </h2>

        <p
          className="rounded-md border border-[var(--border)] p-4 text-[var(--muted)]"
          role="status"
        >
          No schedule available. Create or select a schedule to begin.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">
          Schedule Visualizer
        </h2>

        <p className="text-sm text-[var(--muted)]">
          Execute the schedule one operation at a time.
        </p>
      </div>

      <ScheduleTimeline
        operations={safeOperations}
        completedSteps={safeCompletedSteps}
      />

      {/* Transaction State Visualization */}
      <TransactionStateVisualizer
        transactions={safeTransactions}
        scheduleOperations={safeOperations}
        completedSteps={safeCompletedSteps}
      />

      {/* Execution Controls */}
      <div className="rounded-lg border border-[var(--border)] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">
            Execution Controls
          </h3>

          <span className="text-sm text-[var(--muted)]">
            {safeCompletedSteps} / {safeOperations.length} completed
          </span>
        </div>

        <ExecutionControls
          completedSteps={safeCompletedSteps}
          totalSteps={safeOperations.length}
          onNext={handleNext}
          onPrevious={handlePrevious}
          onReset={handleReset}
        />
      </div>
    </section>
  );
}

export default ScheduleVisualizer;
