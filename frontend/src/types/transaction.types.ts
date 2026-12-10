export type Operation =
  | {
      id: string;
      transactionId: string;
      type: 'READ' | 'WRITE';
      variable: string;
    }
  | {
      id: string;
      transactionId: string;
      type: 'COMMIT' | 'ABORT';
    };

export type Transaction = {
  id: string;
  operations: Operation[];
};