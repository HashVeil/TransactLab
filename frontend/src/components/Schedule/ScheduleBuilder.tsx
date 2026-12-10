
import { useState } from 'react';
import type {
  Operation,
  Transaction,
} from '../../types/transaction.types';
import type {
  Schedule,
  ScheduleMode,
} from '../../types/schedule.types';
import { validateSchedule } from '../../utils/scheduleValidator';
import './Schedule.css';

type ScheduleBuilderProps = {
  transactions: Transaction[];
  onScheduleCreated: (schedule: Schedule) => void;
};

type BuildMode = Extract<
  ScheduleMode,
  'MANUAL' | 'SERIAL' | 'INTERLEAVED' | 'RANDOM'
>;

type DraggedItem = {
  operationId: string;
  source: 'transaction' | 'schedule';
};

function getOperationLabel(operation: Operation): string {
  if ('variable' in operation) {
    return `${operation.type}(${operation.variable})`;
  }

  return operation.type;
}

function generateRandomSchedule(
  transactions: Transaction[],
): Operation[] {
  const remainingOperations = transactions.map(
    (transaction) => [...transaction.operations],
  );

  const operations: Operation[] = [];

  while (remainingOperations.some((queue) => queue.length > 0)) {
    const availableQueues = remainingOperations.filter(
      (queue) => queue.length > 0,
    );

    const randomIndex = Math.floor(
      Math.random() * availableQueues.length,
    );

    const operation = availableQueues[randomIndex]?.shift();

    if (operation) {
      operations.push(operation);
    }
  }

  return operations;
}

function generateInterleavedSchedule(
  transactions: Transaction[],
): Operation[] {
  const operations: Operation[] = [];

  const maxOperations = Math.max(
    0,
    ...transactions.map(
      (transaction) => transaction.operations.length,
    ),
  );

  for (let i = 0; i < maxOperations; i++) {
    for (const transaction of transactions) {
      const operation = transaction.operations[i];

      if (operation) {
        operations.push(operation);
      }
    }
  }

  return operations;
}

function ScheduleBuilder({
  transactions,
  onScheduleCreated,
}: ScheduleBuilderProps) {
  const [mode, setMode] = useState<BuildMode | ''>('');
  const [errors, setErrors] = useState<string[]>([]);
  const [manualOperations, setManualOperations] = useState<Operation[]>([]);
  const [draggedItem, setDraggedItem] = useState<DraggedItem | null>(null);

  const createSchedule = (
    selectedMode: BuildMode,
    operations: Operation[],
  ) => {
    const schedule: Schedule = {
      id: crypto.randomUUID(),
      name:
        selectedMode === 'SERIAL'
          ? 'Serial Schedule'
          : selectedMode === 'INTERLEAVED'
            ? 'Interleaved Schedule'
            : selectedMode === 'RANDOM'
              ? 'Random Schedule'
              : 'Manual Schedule',
      mode: selectedMode,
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

  const handleModeChange = (selectedMode: string) => {
    if (
      selectedMode !== 'SERIAL' &&
      selectedMode !== 'INTERLEAVED' &&
      selectedMode !== 'RANDOM' &&
      selectedMode !== 'MANUAL'
    ) {
      return;
    }

    setMode(selectedMode);
    setErrors([]);
    setManualOperations([]);
    setDraggedItem(null);

    if (transactions.length === 0) {
      setErrors(['Create at least one transaction first.']);
      return;
    }

    if (selectedMode === 'MANUAL') {
      return;
    }

    let operations: Operation[];

    if (selectedMode === 'SERIAL') {
      operations = transactions.flatMap(
        (transaction) => transaction.operations,
      );
    } else if (selectedMode === 'INTERLEAVED') {
      operations = generateInterleavedSchedule(transactions);
    } else {
      operations = generateRandomSchedule(transactions);
    }

    createSchedule(selectedMode, operations);
  };

  // Check whether an operation is already in the manual schedule.
  const isOperationAdded = (operationId: string): boolean => {
    return manualOperations.some(
      (operation) => operation.id === operationId,
    );
  };

  // Add any selected operation at the chosen position.
  const addOperationAt = (
    operation: Operation,
    position: number,
  ) => {
    if (isOperationAdded(operation.id)) {
      return;
    }

    const updatedOperations = [...manualOperations];

    updatedOperations.splice(
      Math.max(0, Math.min(position, updatedOperations.length)),
      0,
      operation,
    );

    setManualOperations(updatedOperations);
    setErrors([]);
  };

  const handleDrop = (position: number) => {
    if (!draggedItem) return;

    if (draggedItem.source === 'transaction') {
      const draggedOperation = transactions
        .flatMap((transaction) => transaction.operations)
        .find((operation) => operation.id === draggedItem.operationId);

      if (draggedOperation) {
        addOperationAt(draggedOperation, position);
      }
    } else {
      const oldIndex = manualOperations.findIndex(
        (operation) => operation.id === draggedItem.operationId,
      );

      if (oldIndex !== -1) {
        const updatedOperations = [...manualOperations];
        const [movedOperation] = updatedOperations.splice(oldIndex, 1);

        if (movedOperation) {
          const newPosition = Math.max(
            0,
            Math.min(
              oldIndex < position ? position - 1 : position,
              updatedOperations.length,
            ),
          );

          updatedOperations.splice(newPosition, 0, movedOperation);

          setManualOperations(updatedOperations);
          setErrors([]);
        }
      }
    }

    setDraggedItem(null);
  };

  const addOperation = (operation: Operation) => {
    addOperationAt(operation, manualOperations.length);
  };

  const undoLastOperation = () => {
    setManualOperations((previous) => previous.slice(0, -1));
    setErrors([]);
  };

  const clearManualSchedule = () => {
    setManualOperations([]);
    setErrors([]);
  };

  const finishManualSchedule = () => {
    createSchedule('MANUAL', manualOperations);
  };

  return (
    <div className="schedule-builder">
      <div className="schedule-builder__transactions">
        <h3>Transactions</h3>

        {transactions.length === 0 ? (
          <p className="schedule-builder__empty">
            Create at least one transaction first.
          </p>
        ) : (
          <div className="schedule-builder__transaction-list">
            {transactions.map((transaction) => (
              <div
                className="schedule-builder__transaction"
                key={transaction.id}
              >
                <h4>{transaction.id}</h4>

                {transaction.operations.length === 0 ? (
                  <p>No operations added.</p>
                ) : (
                  <div className="schedule-builder__operations">
                    {transaction.operations.map((operation, index) => {
                      const isAdded = isOperationAdded(operation.id);
                      const canDrag = mode === 'MANUAL' && !isAdded;

                      return (
                        <div key={operation.id}>
                          <div
                            className={`schedule-builder__operation ${
                              canDrag
                                ? 'schedule-builder__operation--draggable'
                                : ''
                            } ${isAdded ? 'schedule-builder__operation--added' : ''}`}
                            draggable={canDrag}
                            onDragStart={(event) => {
                              if (!canDrag) return;

                              event.dataTransfer.effectAllowed = 'copy';
                              setDraggedItem({
                                operationId: operation.id,
                                source: 'transaction',
                              });
                            }}
                            onDragEnd={() => setDraggedItem(null)}
                            title={
                              canDrag
                                ? 'Drag this operation into the manual schedule'
                                : isAdded
                                  ? 'Already added to the schedule'
                                  : undefined
                            }
                          >
                            {index + 1}. {getOperationLabel(operation)}

                            {mode === 'MANUAL' && (
                              <span className="drag-hint">
                                {isAdded ? ' ✓ Added' : ' ⠿ Drag'}
                              </span>
                            )}
                          </div>

                          {mode === 'MANUAL' && (
                            <button
                              type="button"
                              className="schedule-builder__add-operation"
                              disabled={isAdded}
                              onClick={() => addOperation(operation)}
                            >
                              {isAdded ? 'Added' : 'Add to Schedule'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="schedule-builder__mode">
        <label htmlFor="schedule-mode">Schedule Mode</label>

        <select
          id="schedule-mode"
          value={mode}
          onChange={(event) => handleModeChange(event.target.value)}
        >
          <option value="" disabled>
            Select mode
          </option>
          <option value="SERIAL">Serial</option>
          <option value="INTERLEAVED">Interleaved</option>
          <option value="RANDOM">Random</option>
          <option value="MANUAL">Manual</option>
        </select>
      </div>

      {mode === 'MANUAL' && (
        <div className="schedule-builder__manual">
          <h3>Manual Schedule</h3>

          <p className="schedule-builder__drag-instructions">
            Drag any operation from any transaction into this schedule.
            You can also rearrange the operations in any order.
          </p>

          <ol
            className="schedule-builder__manual-list"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              handleDrop(manualOperations.length);
            }}
          >
            {manualOperations.map((operation, index) => (
              <li
                key={operation.id}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = 'move';
                  setDraggedItem({
                    operationId: operation.id,
                    source: 'schedule',
                  });
                }}
                onDragEnd={() => setDraggedItem(null)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  handleDrop(index);
                }}
                title="Drag to rearrange"
              >
                <span className="manual-step">{index + 1}</span>
                <strong>{operation.transactionId}</strong>
                <span>{getOperationLabel(operation)}</span>
                <span className="manual-drag-handle">⠿</span>
              </li>
            ))}
          </ol>

          {manualOperations.length === 0 && (
            <p className="schedule-builder__empty">
              Drag any operation here to start building your schedule.
            </p>
          )}

          <div
            className="schedule-builder__drop-end"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              handleDrop(manualOperations.length);
            }}
          >
            Drop here to add at the end
          </div>

          <div className="schedule-builder__manual-controls">
            <button
              type="button"
              onClick={undoLastOperation}
              disabled={manualOperations.length === 0}
            >
              Undo Last
            </button>

            <button
              type="button"
              onClick={clearManualSchedule}
              disabled={manualOperations.length === 0}
            >
              Clear
            </button>

            <button
              type="button"
              onClick={finishManualSchedule}
              disabled={manualOperations.length === 0}
            >
              Finish Schedule
            </button>
          </div>
        </div>
      )}

      {errors.length > 0 && (
        <ul className="schedule-builder__errors">
          {errors.map((error, index) => (
            <li key={index}>{error}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ScheduleBuilder;
