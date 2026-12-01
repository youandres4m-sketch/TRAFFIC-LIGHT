/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ClassroomDashboard } from './components/ClassroomDashboard';
import { StudentManagement } from './components/StudentManagement';
import { AppView, Student } from './types';
import { playNegativeSound, playPositiveSound } from './utils/soundEffects';
import { loadClassroomState, saveClassroomState } from './utils/storage';
import {
  applyNegativePoint,
  applyPositivePoint,
  resetStudentState,
} from './utils/trafficLightLogic';

export default function App() {
  const [initialState] = useState(() => loadClassroomState());
  const [students, setStudents] = useState<Student[]>(initialState.students);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    initialState.selectedStudentId,
  );
  const [view, setView] = useState<AppView>(initialState.view);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initialState.soundEnabled);

  const studentsRef = useRef<Student[]>(students);
  studentsRef.current = students;

  useEffect(() => {
    saveClassroomState({
      students,
      selectedStudentId,
      view,
      soundEnabled,
    });
  }, [students, selectedStudentId, view, soundEnabled]);

  const handleUpdateStudents = useCallback((nextStudents: Student[]) => {
    studentsRef.current = nextStudents;
    setStudents(nextStudents);
    setSelectedStudentId((prevId) => {
      if (nextStudents.length === 0) return null;
      if (prevId && nextStudents.some((s) => s.id === prevId)) return prevId;
      return nextStudents[0].id;
    });
  }, []);

  const handleStartClass = useCallback(() => {
    const current = studentsRef.current;
    if (current.length === 0) return;
    setSelectedStudentId((prevId) => {
      if (prevId && current.some((s) => s.id === prevId)) return prevId;
      return current[0].id;
    });
    setView('dashboard');
  }, []);

  const handlePositivePoint = useCallback(
    (id: string) => {
      const current = studentsRef.current;
      const target = current.find((s) => s.id === id);
      if (!target) return;

      const updated = applyPositivePoint(target);
      const changed = updated.status !== target.status || updated.points !== target.points;

      if (!changed) return;

      if (soundEnabled) {
        playPositiveSound();
      }

      const next = current.map((student) => (student.id === id ? updated : student));
      studentsRef.current = next;
      setStudents(next);
    },
    [soundEnabled],
  );

  const handleNegativePoint = useCallback(
    (id: string) => {
      const current = studentsRef.current;
      const target = current.find((s) => s.id === id);
      if (!target) return;

      const updated = applyNegativePoint(target);
      const changed = updated.status !== target.status || updated.points !== target.points;

      if (!changed) return;

      if (soundEnabled) {
        playNegativeSound();
      }

      const next = current.map((student) => (student.id === id ? updated : student));
      studentsRef.current = next;
      setStudents(next);
    },
    [soundEnabled],
  );

  const handleResetAll = useCallback(() => {
    setStudents((prev) => prev.map((student) => resetStudentState(student)));
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  if (view === 'dashboard' && students.length > 0) {
    return (
      <ClassroomDashboard
        students={students}
        selectedStudentId={selectedStudentId}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onSelectStudent={setSelectedStudentId}
        onPositivePoint={handlePositivePoint}
        onNegativePoint={handleNegativePoint}
        onResetAll={handleResetAll}
        onEditStudents={() => setView('management')}
      />
    );
  }

  return (
    <StudentManagement
      students={students}
      onUpdateStudents={handleUpdateStudents}
      onStartClass={handleStartClass}
    />
  );
}
