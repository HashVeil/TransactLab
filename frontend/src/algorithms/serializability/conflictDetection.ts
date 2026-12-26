
import type { Operation } from '../../types/transaction.types';

export type ConflictType = 'RW' | 'WR' | 'WW';

export type Conflict = {
  id: string;
  type: ConflictType;
  variable: string;

  fromTransactionId: string;
  toTransactionId: string;

  earlierOperationId: string;
  laterOperationId: string;

  earlierPosition: number;
  laterPosition: number;
};

export function detectConflicts(
  operations: Operation[]
): Conflict[] {

  const conflicts: Conflict[] = [];

  for (let i = 0; i < operations.length; i++) {
    for (let j = i + 1; j < operations.length; j++) {

      const first = operations[i];
      const second = operations[j];

      // Ignore COMMIT and ABORT operations
      if (!('variable' in first) || !('variable' in second)) {
        continue;
      }

      // Ignore same transaction or different variables
      if (
        first.transactionId === second.transactionId ||
        first.variable !== second.variable
      ) {
        continue;
      }

      let conflictType: ConflictType | null = null;

      // READ followed by WRITE
      if (first.type === 'READ' && second.type === 'WRITE') {
        conflictType = 'RW';
      }

      // WRITE followed by READ
      else if (first.type === 'WRITE' && second.type === 'READ') {
        conflictType = 'WR';
      }

      // WRITE followed by WRITE
      else if (first.type === 'WRITE' && second.type === 'WRITE') {
        conflictType = 'WW';
      }

      // Store detected conflict
      if (conflictType !== null) {
        conflicts.push({
          id: `${first.id}-${second.id}`,
          type: conflictType,
          variable: first.variable,

          fromTransactionId: first.transactionId,
          toTransactionId: second.transactionId,

          earlierOperationId: first.id,
          laterOperationId: second.id,

          earlierPosition: i,
          laterPosition: j,
        });
      }
    }
  }

  return conflicts;
}
