
import type { Operation } from '../../types/transaction.types';
import { analyzeSerializability } from './serializability';
// TEST 1: Non-serializable schedule (Cycle exists)

const schedule1: Operation[] = [
  { id: '1', transactionId: 'T1', type: 'READ', variable: 'A' },
  { id: '2', transactionId: 'T2', type: 'WRITE', variable: 'A' },
  { id: '3', transactionId: 'T2', type: 'READ', variable: 'B' },
  { id: '4', transactionId: 'T1', type: 'WRITE', variable: 'B' },
];

const result1 = analyzeSerializability(schedule1);

console.log('TEST 1 - Non-Serializable Schedule');
console.log('Conflicts:', result1.conflicts);
console.log('Graph:', result1.graph);
console.log('Cycle:', result1.cycleResult);
console.log('Serializable:', result1.isSerializable);
console.log('Serial Order:', result1.serialOrder);