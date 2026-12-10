
import type { Operation, Transaction } from '../types/transaction.types';
import type { Schedule } from '../types/schedule.types';

export type ScheduleValidationResult = {
  valid: boolean;
  errors: string[];
};

const isEndingOperation = (operation: Operation): boolean =>
  operation.type === 'COMMIT' || operation.type === 'ABORT';

const operationsMatch = (
  first: Operation,
  second: Operation
): boolean => {
  if (
    first.id !== second.id ||
    first.transactionId !== second.transactionId ||
    first.type !== second.type
  ) {
    return false;
  }

  if (first.type === 'READ' || first.type === 'WRITE') {
    return (
      (second.type === 'READ' || second.type === 'WRITE') &&
      first.variable === second.variable
    );
  }

  return true;
};

export function validateSchedule(
  schedule: Schedule,
  transactions: Transaction[]
): ScheduleValidationResult {
  const errors: string[] = [];
  const addError = (message: string) => {
    if (!errors.includes(message)) {
      errors.push(message);
    }
  };

  if (!schedule || !Array.isArray(schedule.operations)) {
    return {
      valid: false,
      errors: ['Invalid schedule data.'],
    };
  }

  if (!Array.isArray(transactions) || transactions.length === 0) {
    return {
      valid: false,
      errors: ['No transactions are available.'],
    };
  }

  if (schedule.operations.length === 0) {
    addError('A schedule cannot be empty.');
  }

  // Check for duplicate transaction IDs.
  const transactionMap = new Map<string, Transaction>();

  for (const transaction of transactions) {
    if (!transaction.id) {
      addError('A transaction has an invalid ID.');
      continue;
    }

    if (transactionMap.has(transaction.id)) {
      addError(`Duplicate transaction ID: ${transaction.id}.`);
      continue;
    }

    transactionMap.set(transaction.id, transaction);
  }

  // Store all original operations by their unique IDs.
  const originalOperations = new Map<string, Operation>();

  for (const transaction of transactions) {
    if (!Array.isArray(transaction.operations)) {
      addError(`${transaction.id} has invalid operation data.`);
      continue;
    }

    if (transaction.operations.length === 0) {
      addError(`${transaction.id} has no operations.`);
      continue;
    }

    const endingIndex = transaction.operations.findIndex(
      isEndingOperation
    );

    if (
      endingIndex !== -1 &&
      endingIndex !== transaction.operations.length - 1
    ) {
      addError(
        `${transaction.id} has operations after COMMIT or ABORT.`
      );
    }

    if (endingIndex === -1) {
      addError(`${transaction.id} has no COMMIT or ABORT.`);
    }

    for (const operation of transaction.operations) {
      if (!operation.id) {
        addError(`${transaction.id} contains an operation with no ID.`);
        continue;
      }

      if (operation.transactionId !== transaction.id) {
        addError(
          `Operation ${operation.id} has an incorrect transaction ID.`
        );
      }

      if (originalOperations.has(operation.id)) {
        addError(`Duplicate original operation ID: ${operation.id}.`);
        continue;
      }

      originalOperations.set(operation.id, operation);
    }
  }

  // Track operation IDs and execution order.
  const seenOperationIds = new Set<string>();
  const nextOperationIndex = new Map<string, number>();

  for (const transaction of transactions) {
    nextOperationIndex.set(transaction.id, 0);
  }

  for (const operation of schedule.operations) {
    if (!operation || !operation.id || !operation.transactionId) {
      addError('Schedule contains an invalid operation.');
      continue;
    }

    // Prevent duplicate operations.
    if (seenOperationIds.has(operation.id)) {
      addError(`Operation ${operation.id} appears more than once.`);
      continue;
    }

    seenOperationIds.add(operation.id);

    // Check whether the transaction exists.
    const transaction = transactionMap.get(operation.transactionId);

    if (!transaction) {
      addError(
        `Operation ${operation.id} belongs to an unknown transaction.`
      );
      continue;
    }

    // Check whether the operation exists in the original transaction.
    const originalOperation = originalOperations.get(operation.id);

    if (!originalOperation) {
      addError(
        `Operation ${operation.id} does not exist in its original transaction.`
      );
      continue;
    }

    // Prevent an operation from being changed during schedule construction.
    if (!operationsMatch(operation, originalOperation)) {
      addError(
        `Operation ${operation.id} does not match its original definition.`
      );
      continue;
    }

    // Preserve the original order within each transaction.
    const expectedIndex = nextOperationIndex.get(transaction.id) ?? 0;
    const expectedOperation = transaction.operations[expectedIndex];

    if (!expectedOperation || expectedOperation.id !== operation.id) {
      addError(
        `${transaction.id} operations are not in their original order.`
      );
      continue;
    }

    nextOperationIndex.set(transaction.id, expectedIndex + 1);
  }

  // Ensure every original operation appears in the schedule.
  for (const transaction of transactions) {
    const includedCount = nextOperationIndex.get(transaction.id) ?? 0;

    if (includedCount !== transaction.operations.length) {
      addError(
        `${transaction.id} is missing one or more operations from the schedule.`
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}