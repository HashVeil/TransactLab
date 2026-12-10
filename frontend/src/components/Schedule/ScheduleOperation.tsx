
import type { Operation } from '../../types/transaction.types';

type ScheduleOperationProps = {
  operation: Operation;
  stepNumber: number;
  status: 'completed' | 'current' | 'pending';
};

function ScheduleOperation({
  operation,
  stepNumber,
  status,
}: ScheduleOperationProps) {
  const operationLabel =
    'variable' in operation
      ? `${operation.type}(${operation.variable})`
      : operation.type;

  return (
    <div
      className={`schedule-operation schedule-operation--${status}`}
      aria-current={status === 'current' ? 'step' : undefined}
    >
      <span className="schedule-operation__step">
        {stepNumber}
      </span>

      <span className="schedule-operation__transaction">
        {operation.transactionId}
      </span>

      <span className="schedule-operation__label">
        {operationLabel}
      </span>

      <span className="schedule-operation__status">
        {status}
      </span>
    </div>
  );
}

export default ScheduleOperation;
