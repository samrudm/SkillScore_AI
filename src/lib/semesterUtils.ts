// =========================================================================
// SEMESTER UTILITIES & NORMALIZATION HELPERS
// Supports 1st through 8th Semesters with seamless Roman/Arabic compatibility
// =========================================================================

export interface SemesterOption {
  value: string;
  roman: string;
  label: string;
}

export const ALL_SEMESTERS: SemesterOption[] = [
  { value: '1', roman: 'I', label: 'Semester 1 (I)' },
  { value: '2', roman: 'II', label: 'Semester 2 (II)' },
  { value: '3', roman: 'III', label: 'Semester 3 (III)' },
  { value: '4', roman: 'IV', label: 'Semester 4 (IV)' },
  { value: '5', roman: 'V', label: 'Semester 5 (V)' },
  { value: '6', roman: 'VI', label: 'Semester 6 (VI)' },
  { value: '7', roman: 'VII', label: 'Semester 7 (VII)' },
  { value: '8', roman: 'VIII', label: 'Semester 8 (VIII)' },
];

/**
 * Normalizes any semester string (e.g. 'VII', '7', '7th', 'Semester 7', 'Sem VII')
 * into a single canonical Arabic digit ('1'..'8').
 */
export function normalizeSemester(sem?: string | number | null): string {
  if (sem === undefined || sem === null) return '';
  const clean = sem
    .toString()
    .trim()
    .toUpperCase()
    .replace(/SEMESTER|SEM/gi, '')
    .replace(/(ST|ND|RD|TH)/gi, '')
    .trim();

  const romanMap: Record<string, string> = {
    'I': '1',
    'II': '2',
    'III': '3',
    'IV': '4',
    'V': '5',
    'VI': '6',
    'VII': '7',
    'VIII': '8',
    '1': '1',
    '2': '2',
    '3': '3',
    '4': '4',
    '5': '5',
    '6': '6',
    '7': '7',
    '8': '8',
  };

  return romanMap[clean] || clean;
}

/**
 * Checks whether a course semester matches a student's enrolled semester.
 */
export function isSemesterMatch(courseSem?: string | number | null, studentSem?: string | number | null): boolean {
  if (!studentSem || !courseSem) return true;
  return normalizeSemester(courseSem) === normalizeSemester(studentSem);
}

/**
 * Formats a semester value for UI display (e.g. 'Semester 7 (VII)').
 */
export function formatSemesterLabel(sem?: string | number | null): string {
  const norm = normalizeSemester(sem);
  const found = ALL_SEMESTERS.find((s) => s.value === norm);
  return found ? found.label : sem ? `Semester ${sem}` : 'Semester Unassigned';
}

/**
 * Returns Roman numeral for a normalized semester.
 */
export function getSemesterRoman(sem?: string | number | null): string {
  const norm = normalizeSemester(sem);
  const found = ALL_SEMESTERS.find((s) => s.value === norm);
  return found ? found.roman : (sem?.toString() || '');
}
