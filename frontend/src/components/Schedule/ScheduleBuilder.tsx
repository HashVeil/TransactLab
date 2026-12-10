
import { useState } from 'react';
import type { Transaction } from '../../types/transaction.types';
import type { Schedule, ScheduleMode } from '../../types/schedule.types';
import { validateSchedule } from '../../utils/scheduleValidator';

type ScheduleBuilderProps = {
  transactions: Transaction[];
  onScheduleCreated: (schedule: Schedule) => void;
};

type BuildMode = Extract<ScheduleMode, 'SERIAL' | 'INTERLEAVED'>;

function ScheduleBuilder({
  transactions,
  onScheduleCreated,
}: ScheduleBuilderProps) {
  const [mode, setMode] = useState<BuildMode>('SERIAL');
  const [errors, setErrors] = useState<string[]>([]);

  const handleCreateSchedule = () => {
    if (transactions.length === 0) {
      setErrors(['Create at least one transaction first.']);
      return;
    }

    let operations = [];

    if (mode === 'SERIAL') {
      // Finish each transaction before starting the next.
      operations = transactions.flatMap(
        (transaction) => transaction.operations,
      );
    } else {
      // Take one operation from each transaction in turn.
      const maxOperations = Math.max(
        ...transactions.map((transaction) => transaction.operations.length),
      );

      for (let i = 0; i < maxOperations; i++) {
        for (const transaction of transactions) {
          const operation = transaction.operations[i];

          if (operation) {
            operations.push(operation);
          }
        }
      }
    }

    const schedule: Schedule = {
      id: crypto.randomUUID(),
      name: mode === 'SERIAL' ? 'Serial Schedule' : 'Interleaved Schedule',
      mode,
      operations,
    };

    const result = validateSchedule(schedule, transactions);

    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors([]);
    onScheduleCreated(schedule);
  };

  return (
    <section className="mt-8 space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Schedule Builder</h2>
        <p className="text-sm text-[var(--muted)]">
          Generate a schedule using your existing transactions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="schedule-mode" className="font-medium">
          Schedule Type
        </label>

        <select
          id="schedule-mode"
          value={mode}
          onChange={(event) => {
            setMode(event.target.value as BuildMode);
            setErrors([]);
          }}
          className="rounded-md border border-[var(--border)] bg-[var(--background)] p-2 text-[var(--foreground)]"
        >
          <option value="SERIAL">Serial</option>
          <option value="INTERLEAVED">Interleaved</option>
        </select>

        <button
          type="button"
          onClick={handleCreateSchedule}
          className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Generate Schedule
        </button>
      </div>

      {errors.length > 0 && (
        <div
          className="rounded-md border border-red-500 p-3 text-sm text-red-500"
          role="alert"
        >
          <p className="mb-1 font-semibold">Schedule could not be generated:</p>
          <ul className="list-disc pl-5">
            {errors.map((error, index) => (
              <li key={`${index}-${error}`}>{error}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default ScheduleBuilder;