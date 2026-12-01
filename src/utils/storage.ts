import { AppView, Student } from '../types';

const STORAGE_KEY = 'smart_traffic_light_classroom_v1';

export interface PersistedClassroomState {
  students: Student[];
  selectedStudentId: string | null;
  view: AppView;
  soundEnabled: boolean;
}

function isValidStatus(status: unknown): status is Student['status'] {
  return status === 'green' || status === 'orange' || status === 'red';
}

export function loadClassroomState(): PersistedClassroomState {
  const fallback: PersistedClassroomState = {
    students: [],
    selectedStudentId: null,
    view: 'management',
    soundEnabled: true,
  };

  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<PersistedClassroomState>;
    const validStudents: Student[] = Array.isArray(parsed.students)
      ? parsed.students
          .filter(
            (item): item is Student =>
              Boolean(item) &&
              typeof item.id === 'string' &&
              typeof item.name === 'string' &&
              item.name.trim().length > 0 &&
              isValidStatus(item.status) &&
              typeof item.points === 'number' &&
              Number.isFinite(item.points) &&
              item.points >= 0,
          )
          .map((item) => ({
            ...item,
            name: item.name.trim(),
            points: Math.floor(item.points),
          }))
      : [];

    const selectedExists =
      typeof parsed.selectedStudentId === 'string' &&
      validStudents.some((s) => s.id === parsed.selectedStudentId);

    const view: AppView =
      parsed.view === 'dashboard' && validStudents.length > 0 ? 'dashboard' : 'management';

    const soundEnabled =
      typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true;

    return {
      students: validStudents,
      selectedStudentId: selectedExists
        ? parsed.selectedStudentId!
        : validStudents[0]?.id ?? null,
      view,
      soundEnabled,
    };
  } catch {
    return fallback;
  }
}

export function saveClassroomState(state: PersistedClassroomState): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
