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