// The one and only list of names. First names only: no surnames, gods,
// religious figures or celebrities. Someone from India should review it.
import { seededShuffle } from './random.ts';

export const NAMES = [
  'Amit', 'Neha', 'Vikas', 'Sneha', 'Nikhil', 'Kavya', 'Rahul', 'Isha',
  'Sahil', 'Riya', 'Aman', 'Simran', 'Farhan', 'Ayesha', 'Deepak', 'Ankit',
];

/** How many different name sets exist. A set number travels inside links. */
export const NAME_SETS = 1000;

/** The same set number always gives the same names in the same order. */
export function namesForSet(set: number, count: number): string[] {
  return seededShuffle(NAMES, set + 1).slice(0, count);
}
