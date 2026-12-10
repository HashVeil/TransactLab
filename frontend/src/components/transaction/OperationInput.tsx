
import { useEffect, useState } from 'react';
import type { Operation } from '../../types/transaction.types';

interface OperationInputProps {
  transactionId: string;
  onAddOperation: (operation: Operation) => void;
  editingOperation?: Operation | null;
  onUpdateOperation?: (operation: Operation) => void;
  onCancelEdit?: () => void;
}

function OperationInput({
  transactionId,
  onAddOperation,
  editingOperation,
  onUpdateOperation,
  onCancelEdit,
}: OperationInputProps) {
  const [type, setType] = useState<Operation['type']>('READ');
  const [variable, setVariable] = useState('');

  const requiresVariable = type === 'READ' || type === 'WRITE';

  useEffect(() => {
    if (editingOperation) {
      setType(editingOperation.type);

      if (
        editingOperation.type === 'READ' ||
        editingOperation.type === 'WRITE'
      ) {
        setVariable(editingOperation.variable);
      } else {
        setVariable('');
      }
    } else {
      setType('READ');
      setVariable('');
    }
  }, [editingOperation]);

  const handleSubmit = () => {
    if (requiresVariable && !variable.trim()) {
      return;
    }

    const operationId = editingOperation?.id ?? crypto.randomUUID();

    if (requiresVariable) {
      const operation: Operation = {
        id: operationId,
        transactionId,
        type,
        variable: variable.trim().toUpperCase(),
      };

      if (editingOperation && onUpdateOperation) {
        onUpdateOperation(operation);
      } else {
        onAddOperation(operation);
      }
    } else {
      const operation: Operation = {
        id: operationId,
        transactionId,
        type,
      };

      if (editingOperation && onUpdateOperation) {
        onUpdateOperation(operation);
      } else {
        onAddOperation(operation);
      }
    }

    setVariable('');
    setType('READ');
  };

  const handleCancel = () => {
    setVariable('');
    setType('READ');
    onCancelEdit?.();
  };

  return (
    <div className="flex items-center gap-2">
      <select
        value={type}
        onChange={(event) => {
          setType(event.target.value as Operation['type']);
          setVariable('');
        }}
        className="rounded-md border border-[var(--border)] bg-[var(--card)] p-2"
      >
        <option value="READ">READ</option>
        <option value="WRITE">WRITE</option>
        <option value="COMMIT">COMMIT</option>
        <option value="ABORT">ABORT</option>
      </select>

      {requiresVariable && (
        <input
          type="text"
          value={variable}
          onChange={(event) => setVariable(event.target.value)}
          placeholder="Variable (e.g. A)"
          className="min-w-0 flex-1 rounded-md border border-[var(--border)] bg-[var(--card)] p-2"
        />
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={requiresVariable && !variable.trim()}
        className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {editingOperation ? 'Update' : 'Add'}
      </button>

      {editingOperation && (
        <button
          type="button"
          onClick={handleCancel}
          className="rounded-md border border-[var(--border)] px-3 py-2"
        >
          Cancel
        </button>
      )}
    </div>
  );
}

export default OperationInput;
