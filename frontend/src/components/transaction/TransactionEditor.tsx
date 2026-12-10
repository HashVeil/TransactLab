
import { useState } from 'react';
import OperationInput from './OperationInput';
import type { Operation, Transaction } from '../../types/transaction.types';

type TransactionEditorProps = {
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
};

function TransactionEditor({
  transactions,
  setTransactions,
}: TransactionEditorProps) {
  const [editingOperation, setEditingOperation] = useState<Operation | null>(null);
  const [error, setError] = useState('');

  const isEndingOperation = (operation: Operation) =>
    operation.type === 'COMMIT' || operation.type === 'ABORT';

  const handleAddTransaction = () => {
    setTransactions((current) => {
      const nextNumber =
        current.reduce((max, transaction) => {
          const number = Number(transaction.id.substring(1));
          return Number.isNaN(number) ? max : Math.max(max, number);
        }, 0) + 1;

      const newTransaction: Transaction = {
        id: `T${nextNumber}`,
        operations: [],
      };

      return [...current, newTransaction];
    });

    setError('');
  };

  const handleAddOperation = (operation: Operation) => {
    const transaction = transactions.find(
      (item) => item.id === operation.transactionId
    );

    if (!transaction) {
      setError('Transaction not found.');
      return;
    }

    const lastOperation = transaction.operations.at(-1);

    if (lastOperation && isEndingOperation(lastOperation)) {
      setError(`${transaction.id} has already ended.`);
      return;
    }

    setTransactions((current) =>
      current.map((item) =>
        item.id === operation.transactionId
          ? {
              ...item,
              operations: [...item.operations, operation],
            }
          : item
      )
    );

    setError('');
  };

  const handleUpdateOperation = (updatedOperation: Operation) => {
    const transaction = transactions.find(
      (item) => item.id === updatedOperation.transactionId
    );

    if (!transaction) {
      setError('Transaction not found.');
      return;
    }

    const operationExists = transaction.operations.some(
      (operation) => operation.id === updatedOperation.id
    );

    if (!operationExists) {
      setError('Operation not found.');
      return;
    }

    const updatedOperations = transaction.operations.map((operation) =>
      operation.id === updatedOperation.id ? updatedOperation : operation
    );

    const endingIndex = updatedOperations.findIndex(isEndingOperation);

    if (
      endingIndex !== -1 &&
      endingIndex !== updatedOperations.length - 1
    ) {
      setError('COMMIT or ABORT must be the final operation.');
      return;
    }

    setTransactions((current) =>
      current.map((item) =>
        item.id === updatedOperation.transactionId
          ? { ...item, operations: updatedOperations }
          : item
      )
    );

    setEditingOperation(null);
    setError('');
  };

  const handleRemoveTransaction = (transactionId: string) => {
    setTransactions((current) =>
      current.filter((transaction) => transaction.id !== transactionId)
    );

    if (editingOperation?.transactionId === transactionId) {
      setEditingOperation(null);
    }

    setError('');
  };

  const handleRemoveOperation = (
    transactionId: string,
    operationId: string
  ) => {
    setTransactions((current) =>
      current.map((transaction) =>
        transaction.id === transactionId
          ? {
              ...transaction,
              operations: transaction.operations.filter(
                (operation) => operation.id !== operationId
              ),
            }
          : transaction
      )
    );

    if (editingOperation?.id === operationId) {
      setEditingOperation(null);
    }

    setError('');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Transactions</h3>

        <button
          type="button"
          onClick={handleAddTransaction}
          className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Add Transaction
        </button>
      </div>

      {error && (
        <p className="text-sm text-red-500" role="alert">
          {error}
        </p>
      )}

      {transactions.map((transaction) => (
        <div
          key={transaction.id}
          className="space-y-3 rounded-lg border border-[var(--border)] p-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-semibold">{transaction.id}</h4>

            <button
              type="button"
              onClick={() => handleRemoveTransaction(transaction.id)}
              className="text-red-500 hover:text-red-700"
            >
              Remove Transaction
            </button>
          </div>

          <OperationInput
            transactionId={transaction.id}
            onAddOperation={handleAddOperation}
            editingOperation={
              editingOperation?.transactionId === transaction.id
                ? editingOperation
                : null
            }
            onUpdateOperation={handleUpdateOperation}
            onCancelEdit={() => setEditingOperation(null)}
          />

          {transaction.operations.map((operation) => (
            <div
              key={operation.id}
              className="flex items-center justify-between rounded-md bg-[var(--card)] p-2"
            >
              <span>
                {operation.type === 'READ' || operation.type === 'WRITE'
                  ? `${operation.type}(${operation.variable})`
                  : operation.type}
              </span>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingOperation(operation);
                    setError('');
                  }}
                  className="text-blue-600 hover:text-blue-800"
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleRemoveOperation(transaction.id, operation.id)
                  }
                  className="text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default TransactionEditor;
