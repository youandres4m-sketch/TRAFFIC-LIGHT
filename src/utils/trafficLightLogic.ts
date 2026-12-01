import { ClassStats, ParseResult, Student, TrafficLightStatus } from '../types';

/**
 * Generates a unique client-side ID for an apprentice record.
 */
export function createStudentId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `stu_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * KEY N – POSITIVE POINTS LOGIC:
 * 1. If green -> orange (0 pts)
 * 2. If orange -> red (0 pts)
 * 3. If red -> keep red, increment positive points (+1, +2, +3, ...)
 */
export function applyPositivePoint(student: Student): Student {
  if (student.status === 'green') {
    return { ...student, status: 'orange', points: 0 };
  }
  if (student.status === 'orange') {
    return { ...student, status: 'red', points: 0 };
  }
  return { ...student, status: 'red', points: Math.max(0, student.points) + 1 };
}

/**
 * KEY C – NEGATIVE POINTS LOGIC:
 * 1. If red and points > 0 -> decrease points by 1 (if reaches 0, keep red)
 * 2. If red and points === 0 -> change to orange
 * 3. If orange -> change to green
 * 4. If green -> no change (never negative)
 */
export function applyNegativePoint(student: Student): Student {
  if (student.status === 'red') {
    if (student.points > 0) {
      return { ...student, status: 'red', points: student.points - 1 };
    }
    return { ...student, status: 'orange', points: 0 };
  }
  if (student.status === 'orange') {
    return { ...student, status: 'green', points: 0 };
  }
  return { ...student, status: 'green', points: 0 };
}

/**
 * Resets a single apprentice to initial green status and 0 points.
 */
export function resetStudentState(student: Student): Student {
  return { ...student, status: 'green', points: 0 };
}

/**
 * Normalizes a name string for duplicate detection.
 */
export function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Cleans and separates pasted or typed lines into individual apprentice names,
 * ignoring empty lines and removing case-insensitive duplicates.
 */
export function parseStudentNames(rawText: string): ParseResult {
  const lines = rawText.split(/\r?\n/);
  const seen = new Set<string>();
  const names: string[] = [];
  let emptyLinesIgnored = 0;
  let duplicatesRemoved = 0;

  for (const rawLine of lines) {
    const cleaned = rawLine.trim().replace(/\s+/g, ' ');
    if (!cleaned) {
      emptyLinesIgnored += 1;
      continue;
    }
    const key = cleaned.toLowerCase();
    if (seen.has(key)) {
      duplicatesRemoved += 1;
      continue;
    }
    seen.add(key);
    names.push(cleaned);
  }

  return { names, emptyLinesIgnored, duplicatesRemoved };
}

/**
 * Reconciles a new ordered list of names against existing students so that
 * editing the roster preserves existing traffic light statuses and points.
 */
export function reconcileStudentsWithNames(
  names: string[],
  existingStudents: Student[],
): Student[] {
  const byNormalized = new Map<string, Student>();
  for (const stu of existingStudents) {
    byNormalized.set(normalizeName(stu.name), stu);
  }

  const matchedIds = new Set<string>();
  const result: Student[] = [];

  for (let i = 0; i < names.length; i++) {
    const name = names[i];
    const key = normalizeName(name);
    const existing = byNormalized.get(key);
    if (existing && !matchedIds.has(existing.id)) {
      matchedIds.add(existing.id);
      result.push({ ...existing, name });
    } else {
      result.push({
        id: createStudentId(),
        name,
        status: 'green',
        points: 0,
      });
    }
  }

  return result;
}

/**
 * Computes summary metrics for the classroom dashboard.
 */
export function calculateClassStats(students: Student[]): ClassStats {
  let greenCount = 0;
  let orangeCount = 0;
  let redCount = 0;
  let totalPoints = 0;

  for (const s of students) {
    if (s.status === 'green') greenCount += 1;
    else if (s.status === 'orange') orangeCount += 1;
    else redCount += 1;

    if (s.points > 0) {
      totalPoints += s.points;
    }
  }

  return {
    total: students.length,
    greenCount,
    orangeCount,
    redCount,
    totalPoints,
  };
}

/**
 * Human-readable status label paired with semantic meaning.
 */
export function getStatusLabel(status: TrafficLightStatus): string {
  switch (status) {
    case 'green':
      return 'Green';
    case 'orange':
      return 'Orange';
    case 'red':
      return 'Red';
  }
}

export function getStatusDescription(status: TrafficLightStatus, points: number): string {
  if (status === 'green') return 'Positive Start';
  if (status === 'orange') return 'Intermediate';
  if (points > 0) return `Active Scoring (+${points})`;
  return 'Red Active (0 pts)';
}

export function formatFinalScoreOrStatus(student: Student): string {
  const label = getStatusLabel(student.status);
  if (student.points > 0) {
    return `${label} (+${student.points})`;
  }
  return `${label} (0)`;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates and triggers a CSV file download of all apprentice statuses and scores.
 */
export function exportStudentsToCsv(students: Student[]): void {
  const headers = [
    'Apprentice Name',
    'Traffic Light Status',
    'Positive Numerical Points',
    'Final Score / Status',
  ];

  const rows = students.map((student) => [
    escapeCsvCell(student.name),
    escapeCsvCell(getStatusLabel(student.status)),
    escapeCsvCell(student.points),
    escapeCsvCell(formatFinalScoreOrStatus(student)),
  ]);

  const csvContent =
    '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `smart-traffic-light-results-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
