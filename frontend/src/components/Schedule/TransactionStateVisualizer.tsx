
import type { Operation, Transaction } from '../../types/transaction.types';

type TransactionState =
  | 'ACTIVE'
  | 'PARTIALLY_COMMITTED'
  | 'COMMITTED'
  | 'FAILED'
  | 'ABORTED';

type TransactionStateVisualizerProps = {
  transactions: Transaction[];
  scheduleOperations: Operation[];
  completedSteps: number;
};

function TransactionStateVisualizer({
  transactions,
  scheduleOperations,
  completedSteps,
}: TransactionStateVisualizerProps) {
  const safeCompletedSteps = Math.min(
    Math.max(Math.trunc(completedSteps), 0),
    scheduleOperations.length,
  );

  const executedOperations = scheduleOperations.slice(
    0,
    safeCompletedSteps,
  );

  const currentOperation = scheduleOperations[safeCompletedSteps];

  const getTransactionState = (
    transaction: Transaction,
  ): TransactionState => {
    const executedForTransaction = executedOperations.filter(
      (operation) => operation.transactionId === transaction.id,
    );

    const currentForTransaction =
      currentOperation?.transactionId === transaction.id
        ? currentOperation
        : undefined;

    const hasCommitted = executedForTransaction.some(
      (operation) => operation.type === 'COMMIT',
    );

    const hasAborted = executedForTransaction.some(
      (operation) => operation.type === 'ABORT',
    );

    if (hasCommitted) return 'COMMITTED';
    if (hasAborted) return 'ABORTED';

    if (currentForTransaction?.type === 'COMMIT') {
      return 'PARTIALLY_COMMITTED';
    }

    if (currentForTransaction?.type === 'ABORT') {
      return 'FAILED';
    }

    return 'ACTIVE';
  };

  const stateLabels: Record<TransactionState, string> = {
    ACTIVE: 'Active',
    PARTIALLY_COMMITTED: 'Partially Committed',
    COMMITTED: 'Committed',
    FAILED: 'Failed',
    ABORTED: 'Aborted',
  };

  return (
    <div className="transaction-state-visualizer">
      <h3>Transaction States</h3>

      <div className="transaction-state-visualizer__list">
        {transactions.map((transaction) => {
          const state = getTransactionState(transaction);

          return (
            <div
              className="transaction-state-visualizer__item"
              key={transaction.id}
            >
              <strong>{transaction.id}</strong>

              <span
                className={`transaction-state-visualizer__badge transaction-state-visualizer__badge--${state.toLowerCase().replace('_', '-')}`}
              >
                {stateLabels[state]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TransactionStateVisualizer;
