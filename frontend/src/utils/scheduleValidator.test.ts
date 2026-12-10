
import { describe, it, expect } from 'vitest';
import { validateSchedule } from './scheduleValidator';
import type { Transaction, Operation } from '../types/transaction.types';
import type { Schedule } from '../types/schedule.types';

// Creates a fresh set of transactions for each test.
function createTransactions(): Transaction[] {
  return [
    {
      id: 'T1',
      operations: [
        {
          id: 'op1',
          transactionId: 'T1',
          type: 'READ',
          variable: 'A',
        },
        {
          id: 'op2',
          transactionId: 'T1',
          type: 'WRITE',
          variable: 'A',
        },
        {
          id: 'op3',
          transactionId: 'T1',
          type: 'COMMIT',
        },
      ],
    },
    {
      id: 'T2',
      operations: [
        {
          id: 'op4',
          transactionId: 'T2',
          type: 'READ',
          variable: 'B',
        },
        {
          id: 'op5',
          transactionId: 'T2',
          type: 'WRITE',
          variable: 'B',
        },
        {
          id: 'op6',
          transactionId: 'T2',
          type: 'COMMIT',
        },
      ],
    },
  ];
}

// Creates a schedule using the supplied operations.
function createSchedule(operations: Operation[]): Schedule {
  return {
    id: 'S1',
    name: 'Test Schedule',
    mode: 'MANUAL',
    operations,
  };
}

describe('Schedule Validator', () => {
  it('accepts a valid serial schedule', () => {
    const transactions = createTransactions();

    const schedule = createSchedule([
      ...transactions[0].operations,
      ...transactions[1].operations,
    ]);

    expect(validateSchedule(schedule, transactions).valid).toBe(true);
  });

  it('accepts a valid interleaved schedule', () => {
    const transactions = createTransactions();

    const schedule = createSchedule([
      transactions[0].operations[0],
      transactions[1].operations[0],
      transactions[0].operations[1],
      transactions[1].operations[1],
      transactions[0].operations[2],
      transactions[1].operations[2],
    ]);

    expect(validateSchedule(schedule, transactions).valid).toBe(true);
  });

  it('rejects an empty schedule', () => {
    const transactions = createTransactions();
    const schedule = createSchedule([]);

    const result = validateSchedule(schedule, transactions);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('A schedule cannot be empty.');
  });

  it('rejects duplicate operations', () => {
    const transactions = createTransactions();

    const schedule = createSchedule([
      transactions[0].operations[0],
      transactions[0].operations[0],
    ]);

    const result = validateSchedule(schedule, transactions);

    expect(result.valid).toBe(false);
    expect(
      result.errors.some((error) =>
        error.includes('appears more than once'),
      ),
    ).toBe(true);
  });

  it('rejects missing operations', () => {
    const transactions = createTransactions();

    const schedule = createSchedule([
      transactions[0].operations[0],
      transactions[0].operations[2],
      ...transactions[1].operations,
    ]);

    const result = validateSchedule(schedule, transactions);

    expect(result.valid).toBe(false);
    expect(
      result.errors.some((error) =>
        error.includes('missing one or more operations'),
      ),
    ).toBe(true);
  });

  it('accepts operations in a different transaction order', () => {
    const transactions = createTransactions();

    const schedule = createSchedule([
      transactions[0].operations[1],
      transactions[0].operations[0],
      transactions[0].operations[2],
      ...transactions[1].operations,
    ]);

    const result = validateSchedule(schedule, transactions);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('rejects a transaction without COMMIT or ABORT', () => {
    const transactions = createTransactions();

    transactions[0].operations.pop();

    const schedule = createSchedule([
      ...transactions[0].operations,
      ...transactions[1].operations,
    ]);

    const result = validateSchedule(schedule, transactions);

    expect(result.valid).toBe(false);
    expect(
      result.errors.some((error) =>
        error.includes('no COMMIT or ABORT'),
      ),
    ).toBe(true);
  });

  it('rejects operations after ABORT', () => {
    const transactions = createTransactions();

    transactions[0].operations = [
      transactions[0].operations[0],
      {
        id: 'abort1',
        transactionId: 'T1',
        type: 'ABORT',
      },
      transactions[0].operations[1],
    ];

    const schedule = createSchedule([
      ...transactions[0].operations,
      ...transactions[1].operations,
    ]);

    const result = validateSchedule(schedule, transactions);

    expect(result.valid).toBe(false);
    expect(
      result.errors.some((error) =>
        error.includes('operations after COMMIT or ABORT'),
      ),
    ).toBe(true);
  });

  it('rejects an unknown transaction reference', () => {
    const transactions = createTransactions();

    const unknownOperation: Operation = {
      id: 'unknown1',
      transactionId: 'T99',
      type: 'READ',
      variable: 'X',
    };

    const schedule = createSchedule([
      unknownOperation,
      ...transactions[0].operations,
      ...transactions[1].operations,
    ]);

    const result = validateSchedule(schedule, transactions);

    expect(result.valid).toBe(false);
    expect(
      result.errors.some((error) =>
        error.includes('unknown transaction'),
      ),
    ).toBe(true);
  });

  it('rejects duplicate transaction IDs', () => {
    const transactions = createTransactions();

    transactions.push({
      id: 'T1',
      operations: [],
    });

    const schedule = createSchedule([
      ...transactions[0].operations,
      ...transactions[1].operations,
    ]);

    const result = validateSchedule(schedule, transactions);

    expect(result.valid).toBe(false);
    expect(
      result.errors.some((error) =>
        error.includes('Duplicate transaction ID'),
      ),
    ).toBe(true);
  });

  it('rejects a schedule with no available transactions', () => {
    const schedule = createSchedule([]);

    const result = validateSchedule(schedule, []);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('No transactions are available.');
  });
});
