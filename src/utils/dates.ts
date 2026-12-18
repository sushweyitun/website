import type { YearMonth } from '../data/experience';

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function formatYearMonth({ year, month }: YearMonth): string {
  return `${months[month - 1]} ${year}`;
}

/** ISO-ish string for <time datetime>. */
export function isoYearMonth({ year, month }: YearMonth): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}
