import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  RotateCcw,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Student } from '../types';
import {
  calculateClassStats,
  exportStudentsToCsv,
  getStatusLabel,
} from '../utils/trafficLightLogic';
import { ConfirmModal } from './ConfirmModal';
import { MiniTrafficLight, TrafficLight } from './TrafficLight';

interface ClassroomDashboardProps {
  students: Student[];
  selectedStudentId: string | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSelectStudent: (id: string) => void;
  onPositivePoint: (id: string) => void;
  onNegativePoint: (id: string) => void;
  onResetAll: () => void;
  onEditStudents: () => void;
}

export const ClassroomDashboard: React.FC<ClassroomDashboardProps> = ({
  students,
  selectedStudentId,
  soundEnabled,
  onToggleSound,
  onSelectStudent,
  onPositivePoint,
  onNegativePoint,
  onResetAll,
  onEditStudents,
}) => {
  const [isResetAllModalOpen, setIsResetAllModalOpen] = useState(false);
  const [activeKeyFlash, setActiveKeyFlash] = useState<'left' | 'right' | 'n' | 'c' | null>(null);
  const cardRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const flashTimerRef = useRef<number | null>(null);

  const selectedIndex = useMemo(() => {
    if (students.length === 0) return -1;
    const idx = students.findIndex((s) => s.id === selectedStudentId);
    return idx >= 0 ? idx : 0;
  }, [students, selectedStudentId]);

  const selectedStudent = selectedIndex >= 0 ? students[selectedIndex] : null;
  const stats = useMemo(() => calculateClassStats(students), [students]);

  const triggerKeyFlash = (key: 'left' | 'right' | 'n' | 'c') => {
    setActiveKeyFlash(key);
    if (flashTimerRef.current) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setActiveKeyFlash(null);
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  // Automatically scroll horizontal overview strip to keep selected apprentice visible
  useEffect(() => {
    if (!selectedStudent) return;
    const el = cardRefs.current.get(selectedStudent.id);
    if (el) {
      el.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [selectedStudent?.id]);

  // Global keyboard navigation & scoring shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isResetAllModalOpen) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!selectedStudent) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        triggerKeyFlash('right');
        if (selectedIndex < students.length - 1) {
          onSelectStudent(students[selectedIndex + 1].id);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        triggerKeyFlash('left');
        if (selectedIndex > 0) {
          onSelectStudent(students[selectedIndex - 1].id);
        }
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        triggerKeyFlash('n');
        onPositivePoint(selectedStudent.id);
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        triggerKeyFlash('c');
        onNegativePoint(selectedStudent.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isResetAllModalOpen,
    onNegativePoint,
    onPositivePoint,
    onSelectStudent,
    selectedIndex,
    selectedStudent,
    students,
  ]);

  if (!selectedStudent) {
    return null;
  }

  const statusBorderAccent =
    selectedStudent.status === 'green'
      ? 'border-emerald-500/35'
      : selectedStudent.status === 'orange'
        ? 'border-orange-500/35'
        : 'border-red-500/35';

  const canGoPrev = selectedIndex > 0;
  const canGoNext = selectedIndex < students.length - 1;

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col justify-between">
      {/* Subtle atmospheric gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(30,41,59,0.45)_0%,rgba(11,17,32,0)_65%)]"
      />

      {/* Top Header Bar */}
      <header className="relative z-20 border-b border-slate-800/80 bg-[#0B1120]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand Zone */}
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <div
              className="flex flex-col gap-0.5 rounded-md border border-slate-700/80 bg-slate-900 p-1"
              aria-hidden="true"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
              <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </div>
            <span className="font-display text-base font-bold tracking-tight text-slate-50 sm:text-lg">
              Smart Traffic Light
            </span>
          </div>

          {/* Class Summary Strip */}
          <div
            className="order-3 flex w-full flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-slate-800/70 pt-2.5 text-xs lg:order-2 lg:w-auto lg:border-t-0 lg:pt-0"
            aria-label="Class summary"
          >
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-slate-400">Apprentices</span>
              <span className="font-mono font-semibold text-slate-100 tabular-nums">
                {stats.total}
              </span>
            </div>

            <span aria-hidden="true" className="hidden sm:inline text-slate-700">|</span>

            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              <span className="text-slate-400">Green</span>
              <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                {stats.greenCount}
              </span>
            </div>

            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2 w-2 rounded-full bg-orange-400" aria-hidden="true" />
              <span className="text-slate-400">Orange</span>
              <span className="font-mono font-semibold text-orange-400 tabular-nums">
                {stats.orangeCount}
              </span>
            </div>

            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2 w-2 rounded-full bg-red-500" aria-hidden="true" />
              <span className="text-slate-400">Red</span>
              <span className="font-mono font-semibold text-red-400 tabular-nums">
                {stats.redCount}
              </span>
            </div>

            <span aria-hidden="true" className="hidden sm:inline text-slate-700">|</span>

            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-slate-400">Total Points</span>
              <span className="font-mono font-semibold text-slate-100 tabular-nums">
                +{stats.totalPoints}
              </span>
            </div>
          </div>

          {/* Primary Classroom Actions + Discreet Sound Toggle */}
          <div className="order-2 flex items-center gap-2 sm:gap-2.5 lg:order-3 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              aria-pressed={soundEnabled}
              title={soundEnabled ? 'Sound effects on (click to mute)' : 'Sound effects muted (click to enable)'}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 shrink-0 ${
                soundEnabled
                  ? 'border-slate-700/80 bg-slate-900/90 text-slate-200 hover:border-slate-600 hover:bg-slate-800'
                  : 'border-slate-800 bg-slate-900/50 text-slate-500 hover:border-slate-700 hover:text-slate-300'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onEditStudents}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <Users className="h-3.5 w-3.5 text-slate-400" />
              <span>Edit Students</span>
            </button>

            <button
              type="button"
              onClick={() => exportStudentsToCsv(students)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => setIsResetAllModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset All</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Focal Stage */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex w-full items-center justify-center gap-4 sm:gap-8">
          {/* Previous Apprentice Chevron (outside card) */}
          <button
            type="button"
            onClick={() => canGoPrev && onSelectStudent(students[selectedIndex - 1].id)}
            disabled={!canGoPrev}
            aria-label="Previous apprentice"
            className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-slate-800 bg-[#111827]/90 text-slate-300 shadow-md transition-all duration-150 hover:border-slate-700 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {/* Central Selected Apprentice Card — Strictly ONLY Traffic Light + Full Name */}
          <div
            className={`relative w-full max-w-2xl overflow-hidden rounded-3xl border bg-gradient-to-b from-[#131b2e] to-[#0f172a] px-8 py-10 shadow-[0_28px_60px_-15px_rgba(0,0,0,0.65)] transition-colors duration-200 sm:px-12 sm:py-12 ${statusBorderAccent}`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedStudent.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center justify-center gap-8 md:flex-row md:gap-12"
              >
                {/* 1. Large Traffic Light (with score rendered inside red circle when points > 0) */}
                <div className="flex shrink-0 items-center justify-center">
                  <TrafficLight
                    status={selectedStudent.status}
                    points={selectedStudent.points}
                    size="lg"
                  />
                </div>

                {/* 2. Apprentice Full Name */}
                <div className="flex min-w-0 flex-1 items-center justify-center text-center md:justify-start md:text-left">
                  <h1
                    className="w-full font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl lg:text-5xl lg:leading-[1.12]"
                    style={{ textWrap: 'balance' }}
                  >
                    {selectedStudent.name}
                  </h1>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Next Apprentice Chevron (outside card) */}
          <button
            type="button"
            onClick={() => canGoNext && onSelectStudent(students[selectedIndex + 1].id)}
            disabled={!canGoNext}
            aria-label="Next apprentice"
            className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-slate-800 bg-[#111827]/90 text-slate-300 shadow-md transition-all duration-150 hover:border-slate-700 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </main>

      {/* Bottom Student Overview Strip & Keyboard Shortcut Guide */}
      <footer className="relative z-20 border-t border-slate-800/80 bg-[#0d1424]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 pt-3.5 pb-3 sm:px-6 lg:px-8">
          <div className="mb-2.5 flex items-center justify-between gap-4">
            <h2 className="text-xs font-semibold text-slate-400">
              Classroom Overview
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {selectedIndex + 1} / {students.length} selected
            </span>
          </div>

          {/* Horizontal Apprentice Navigation Strip */}
          <div
            className="custom-scrollbar flex items-stretch gap-2.5 overflow-x-auto pb-2.5"
            role="listbox"
            aria-label="Apprentices"
          >
            {students.map((student, idx) => {
              const isSelected = student.id === selectedStudent.id;
              const ringStyle = isSelected
                ? student.status === 'green'
                  ? 'border-emerald-400/80 bg-emerald-500/10 shadow-[0_0_20px_-6px_rgba(52,211,153,0.45)]'
                  : student.status === 'orange'
                    ? 'border-orange-400/80 bg-orange-500/10 shadow-[0_0_20px_-6px_rgba(251,146,60,0.45)]'
                    : 'border-red-400/80 bg-red-500/10 shadow-[0_0_20px_-6px_rgba(248,113,113,0.45)]'
                : 'border-slate-800/90 bg-[#111827]/80 hover:border-slate-700 hover:bg-slate-800/70';

              return (
                <button
                  key={student.id}
                  ref={(el) => {
                    if (el) cardRefs.current.set(student.id, el);
                    else cardRefs.current.delete(student.id);
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => onSelectStudent(student.id)}
                  title={student.name}
                  className={`flex w-44 shrink-0 items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${ringStyle}`}
                >
                  <MiniTrafficLight status={student.status} />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {student.points > 0 && (
                        <span className="font-mono text-xs font-bold text-slate-100 tabular-nums">
                          +{student.points}
                        </span>
                      )}
                    </div>
                    <p
                      className={`truncate text-sm font-medium ${
                        isSelected ? 'text-white' : 'text-slate-200'
                      }`}
                    >
                      {student.name}
                    </p>
                    <p
                      className={`text-[11px] font-medium ${
                        student.status === 'green'
                          ? 'text-emerald-400'
                          : student.status === 'orange'
                            ? 'text-orange-400'
                            : 'text-red-400'
                      }`}
                    >
                      {getStatusLabel(student.status)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Compact Keyboard Shortcut Guide */}
          <div className="mt-1 flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 border-t border-slate-800/70 pt-2.5 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <kbd
                className={`rounded border px-1.5 py-0.5 font-mono text-[11px] transition-colors ${
                  activeKeyFlash === 'left'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 bg-slate-900 text-slate-200'
                }`}
              >
                ←
              </kbd>
              <kbd
                className={`rounded border px-1.5 py-0.5 font-mono text-[11px] transition-colors ${
                  activeKeyFlash === 'right'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 bg-slate-900 text-slate-200'
                }`}
              >
                →
              </kbd>
              <span>Navigate apprentices</span>
            </div>

            <div className="flex items-center gap-1.5">
              <kbd
                className={`rounded border px-1.5 py-0.5 font-mono text-[11px] transition-colors ${
                  activeKeyFlash === 'n'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 bg-slate-900 text-slate-200'
                }`}
              >
                N
              </kbd>
              <span>Positive point (Green → Orange → Red → 1, 2...)</span>
            </div>

            <div className="flex items-center gap-1.5">
              <kbd
                className={`rounded border px-1.5 py-0.5 font-mono text-[11px] transition-colors ${
                  activeKeyFlash === 'c'
                    ? 'border-orange-400 bg-orange-500/20 text-orange-200'
                    : 'border-slate-700 bg-slate-900 text-slate-200'
                }`}
              >
                C
              </kbd>
              <span>Negative point (-1 → Red → Orange → Green)</span>
            </div>
          </div>
        </div>
      </footer>

      <ConfirmModal
        isOpen={isResetAllModalOpen}
        title="Reset all apprentices?"
        message="This will reset every apprentice back to Green status and clear all assigned numerical points to 0. This action cannot be undone."
        confirmLabel="Reset All"
        onConfirm={() => {
          onResetAll();
          setIsResetAllModalOpen(false);
        }}
        onCancel={() => setIsResetAllModalOpen(false)}
      />
    </div>
  );
};
