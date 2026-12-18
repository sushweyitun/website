import type { YearMonth } from './experience';

export interface Education {
  degree: string;
  institution: string;
  /** Short form shown after the institution, e.g. "JAIST". */
  abbreviation?: string;
  /** Official website (English version where available). */
  url?: string;
  location: string;
  start: YearMonth;
  end: YearMonth;
}

export const education: Education[] = [
  {
    degree: 'Master of Information Science',
    institution: 'Japan Advanced Institute of Science and Technology',
    abbreviation: 'JAIST',
    url: 'https://www.jaist.ac.jp/english/',
    location: 'Ishikawa, Japan',
    start: { year: 2019, month: 10 },
    end: { year: 2021, month: 9 },
  },
  {
    degree: 'Bachelor of Computer Science',
    institution: 'University of Information Technology',
    url: 'https://www.uit.edu.mm/',
    location: 'Yangon, Myanmar',
    start: { year: 2014, month: 12 },
    end: { year: 2019, month: 9 },
  },
];
