
import type { Operation } from './transaction.types';

// Different ways a schedule can be created.
export type ScheduleMode =
  | 'MANUAL'
  | 'SERIAL'
  | 'INTERLEAVED'
  | 'RANDOM';

// Represents one complete ordered schedule.
export type Schedule = {
  id: string;
  name: string;
  mode: ScheduleMode;
  operations: Operation[];
};
