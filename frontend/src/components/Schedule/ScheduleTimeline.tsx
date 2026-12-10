
import type { Operation } from '../../types/transaction.types';
import ScheduleOperation from './ScheduleOperation';

type ScheduleTimelineProps = {
  operations: Operation[];
  completedSteps: number;
};

function ScheduleTimeline({
  operations,
  completedSteps,
}: ScheduleTimelineProps) {
  // Protect the component from unexpected empty or invalid input.
  const safeOperations = Array.isArray(operations) ? operations : [];

  // Keep execution progress within valid boundaries.
  const safeCompletedSteps = Number.isFinite(completedSteps)
    ? Math.min(
        Math.max(Math.trunc(completedSteps), 0),
        safeOperations.length,
      )
    : 0;

  // Handle an empty schedule.
  if (safeOperations.length === 0) {
    return (
      <div className="schedule-timeline__empty" role="status">
        No operations in the schedule yet.
      </div>
    );
  }

  return (
    <div className="schedule-timeline">
      <ol className="schedule-timeline__list" aria-label="Schedule execution order">
        {safeOperations.map((operation, index) => {
          const status =
            index < safeCompletedSteps
              ? 'completed'
              : index === safeCompletedSteps
                ? 'current'
                : 'pending';

          return (
            <li
              className="schedule-timeline__item"
              key={`${operation.id}-${index}`}
            >
              <ScheduleOperation
                operation={operation}
                stepNumber={index + 1}
                status={status}
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default ScheduleTimeline;
