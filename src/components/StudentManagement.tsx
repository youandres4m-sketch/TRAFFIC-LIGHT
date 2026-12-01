import React, { useMemo, useState } from 'react';
import {
  Check,
  Pencil,
  Play,
  Plus,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Student } from '../types';
import {
  createStudentId,
  getStatusLabel,
  normalizeName,
  parseStudentNames,
  reconcileStudentsWithNames,
} from '../utils/trafficLightLogic';
import { ConfirmModal } from './ConfirmModal';
import { MiniTrafficLight } from './TrafficLight';

interface StudentManagementProps {
  students: Student[];
  onUpdateStudents: (nextStudents: Student[]) => void;
  onStartClass: () => void;
}

const SAMPLE_COHORT = [
  'Alejandro Morales',
  'Camila Andrea Rojas',
  'Santiago Vargas',
  'Valentina Restrepo',
  'Mateo Giraldo',
  'Lucía Fernanda Díaz',
  'Sebastián Ospina',
  'Mariana Castillo',
  'Nicolás Herrera',
  'Isabela Mendoza',
  'Daniela Quintero',
  'Juan Esteban Parra',
];

export const StudentManagement: React.FC<StudentManagementProps> = ({
  students,
  onUpdateStudents,
  onStartClass,
}) => {
  const [bulkText, setBulkText] = useState<string>(() =>
    students.map((s) => s.name).join('\n'),
  );
  const [manualName, setManualName] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [editingError, setEditingError] = useState<string | null>(null);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  const parseStats = useMemo(() => parseStudentNames(bulkText), [bulkText]);

  const hasActiveProgress = useMemo(
    () => students.some((s) => s.status !== 'green' || s.points > 0),
    [students],
  );

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => s.name.toLowerCase().includes(q));
  }, [students, searchQuery]);

  const handleBulkChange = (value: string) => {
    setBulkText(value);
    const parsed = parseStudentNames(value);
    const reconciled = reconcileStudentsWithNames(parsed.names, students);
    onUpdateStudents(reconciled);
  };

  const handleCleanDuplicatesInText = () => {
    const parsed = parseStudentNames(bulkText);
    const cleanedText = parsed.names.join('\n');
    setBulkText(cleanedText);
    onUpdateStudents(reconcileStudentsWithNames(parsed.names, students));
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualName.trim().replace(/\s+/g, ' ');
    if (!cleaned) {
      setManualError('Please enter an apprentice name.');
      return;
    }

    const normalized = normalizeName(cleaned);
    if (students.some((s) => normalizeName(s.name) === normalized)) {
      setManualError('This apprentice is already in the list.');
      return;
    }

    const newStudent: Student = {
      id: createStudentId(),
      name: cleaned,
      status: 'green',
      points: 0,
    };

    const nextStudents = [...students, newStudent];
    onUpdateStudents(nextStudents);
    setBulkText(nextStudents.map((s) => s.name).join('\n'));
    setManualName('');
    setManualError(null);
  };

  const startEditing = (student: Student) => {
    setEditingId(student.id);
    setEditingValue(student.name);
    setEditingError(null);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingValue('');
    setEditingError(null);
  };

  const saveEditing = (id: string) => {
    const cleaned = editingValue.trim().replace(/\s+/g, ' ');
    if (!cleaned) {
      setEditingError('Name cannot be empty.');
      return;
    }

    const normalized = normalizeName(cleaned);
    if (students.some((s) => s.id !== id && normalizeName(s.name) === normalized)) {
      setEditingError('Another apprentice already has this name.');
      return;
    }

    const nextStudents = students.map((s) => (s.id === id ? { ...s, name: cleaned } : s));
    onUpdateStudents(nextStudents);
    setBulkText(nextStudents.map((s) => s.name).join('\n'));
    cancelEditing();
  };

  const handleDeleteStudent = (id: string) => {
    const nextStudents = students.filter((s) => s.id !== id);
    onUpdateStudents(nextStudents);
    setBulkText(nextStudents.map((s) => s.name).join('\n'));
    if (editingId === id) {
      cancelEditing();
    }
  };

  const handleLoadSample = () => {
    const joined = SAMPLE_COHORT.join('\n');
    setBulkText(joined);
    onUpdateStudents(reconcileStudentsWithNames(SAMPLE_COHORT, students));
    setManualError(null);
  };

  const handleRequestClearAll = () => {
    if (students.length === 0) return;
    if (hasActiveProgress) {
      setIsClearModalOpen(true);
    } else {
      executeClearAll();
    }
  };

  const executeClearAll = () => {
    setBulkText('');
    onUpdateStudents([]);
    setSearchQuery('');
    cancelEditing();
    setIsClearModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col">
      {/* Subtle top ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-gradient-to-b from-slate-900/60 to-transparent"
      />

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B1120]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <div
              className="flex flex-col gap-0.5 rounded-md border border-slate-700/80 bg-slate-900 p-1"
              aria-hidden="true"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
              <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-50">
              Smart Traffic Light
            </span>
          </div>

          <div className="hidden md:flex items-center gap-4 text-sm text-slate-400 whitespace-nowrap">
            <span>Classroom Points Manager</span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span className="font-mono text-slate-200 tabular-nums">
              {students.length} {students.length === 1 ? 'apprentice' : 'apprentices'}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartClass}
              disabled={students.length === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition-all duration-150 hover:bg-emerald-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 whitespace-nowrap shrink-0"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>START CLASS</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6 flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              Apprentice Roster Setup
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Paste your apprentice list one name per line, add individuals manually, or edit names before starting class.
            </p>
          </div>
          {hasActiveProgress && (
            <p className="text-xs font-medium text-emerald-400 whitespace-nowrap">
              Existing class scores are preserved while editing
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Bulk Paste & Manual Add */}
          <section className="lg:col-span-5 flex flex-col gap-6">
            {/* Bulk Paste Card */}
            <div className="rounded-2xl border border-slate-800 bg-[#111827]/90 p-5 shadow-lg">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="bulk-roster-textarea"
                  className="font-display text-base font-semibold text-slate-100"
                >
                  Paste Apprentice List
                </label>
                <span className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                  {parseStats.names.length} detected
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Each line automatically creates an individual apprentice card. No limit on class size.
              </p>

              <textarea
                id="bulk-roster-textarea"
                value={bulkText}
                onChange={(e) => handleBulkChange(e.target.value)}
                rows={11}
                placeholder={'Paste names here, one per line:\nAlejandro Morales\nCamila Andrea Rojas\nSantiago Vargas'}
                className="custom-scrollbar mt-3.5 w-full rounded-xl border border-slate-700/80 bg-[#0B1120] px-4 py-3 text-sm leading-relaxed text-slate-100 placeholder:text-slate-600 focus:border-emerald-500/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />

              {/* Duplicate / Empty feedback & utility buttons */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-400">
                  {parseStats.duplicatesRemoved > 0 ? (
                    <button
                      type="button"
                      onClick={handleCleanDuplicatesInText}
                      className="text-amber-400 underline decoration-amber-400/50 underline-offset-2 hover:text-amber-300"
                    >
                      {parseStats.duplicatesRemoved} duplicate{' '}
                      {parseStats.duplicatesRemoved === 1 ? 'entry' : 'entries'} skipped — clean text
                    </button>
                  ) : (
                    <span>Blank lines are ignored automatically</span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {students.length === 0 && (
                    <button
                      type="button"
                      onClick={handleLoadSample}
                      className="text-xs font-medium text-emerald-400 transition-colors hover:text-emerald-300 whitespace-nowrap"
                    >
                      Load Sample Class
                    </button>
                  )}
                  {students.length > 0 && (
                    <button
                      type="button"
                      onClick={handleRequestClearAll}
                      className="text-xs font-medium text-slate-400 transition-colors hover:text-red-400 whitespace-nowrap"
                    >
                      Clear List
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Individual Manual Add Card */}
            <div className="rounded-2xl border border-slate-800 bg-[#111827]/90 p-5 shadow-lg">
              <h2 className="font-display text-base font-semibold text-slate-100">
                Add Individual Apprentice
              </h2>
              <form onSubmit={handleManualAdd} className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                <div className="flex-1">
                  <label htmlFor="manual-student-input" className="sr-only">
                    Apprentice full name
                  </label>
                  <input
                    id="manual-student-input"
                    type="text"
                    value={manualName}
                    onChange={(e) => {
                      setManualName(e.target.value);
                      if (manualError) setManualError(null);
                    }}
                    placeholder="Enter apprentice full name..."
                    className="w-full rounded-xl border border-slate-700/80 bg-[#0B1120] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-slate-600 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Apprentice</span>
                </button>
              </form>
              {manualError && (
                <p className="mt-2 text-xs font-medium text-red-400" role="alert">
                  {manualError}
                </p>
              )}
            </div>
          </section>

          {/* Right Column: Individual Student Cards */}
          <section className="lg:col-span-7 flex flex-col rounded-2xl border border-slate-800 bg-[#111827]/90 p-5 shadow-lg">
            <div className="flex flex-col gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <Users className="h-5 w-5 text-slate-400" />
                <h2 className="font-display text-base font-semibold text-slate-100">
                  Individual Apprentice Cards
                </h2>
                <span className="font-mono text-sm text-slate-400 tabular-nums">
                  ({students.length})
                </span>
              </div>

              {students.length > 0 && (
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter apprentices..."
                    aria-label="Filter apprentices"
                    className="w-full rounded-lg border border-slate-700/80 bg-[#0B1120] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              )}
            </div>

            {students.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-800 bg-[#0B1120] text-slate-500">
                  <UserPlus className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-slate-200">
                  No apprentices added yet
                </h3>
                <p className="mt-1.5 max-w-sm text-sm text-slate-400">
                  Paste your roster in the text area on the left or add apprentices one by one to begin.
                </p>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="mt-5 rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  Load Sample SENA Roster
                </button>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-400">
                No apprentices match "{searchQuery}".
              </div>
            ) : (
              <div className="custom-scrollbar mt-4 grid max-h-[34rem] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredStudents.map((student) => {
                  const globalIndex = students.findIndex((s) => s.id === student.id);
                  const isEditing = editingId === student.id;
                  const hasCustomScore = student.status !== 'green' || student.points > 0;

                  return (
                    <div
                      key={student.id}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-[#0B1120]/90 px-3.5 py-2.5 transition-colors hover:border-slate-700"
                    >
                      {isEditing ? (
                        <div className="flex flex-1 flex-col gap-1.5">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={editingValue}
                              autoFocus
                              onChange={(e) => {
                                setEditingValue(e.target.value);
                                if (editingError) setEditingError(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  saveEditing(student.id);
                                } else if (e.key === 'Escape') {
                                  e.preventDefault();
                                  cancelEditing();
                                }
                              }}
                              className="w-full rounded-lg border border-emerald-500/60 bg-slate-900 px-2.5 py-1.5 text-sm text-slate-100 focus:outline-none"
                              aria-label={`Edit name for ${student.name}`}
                            />
                            <button
                              type="button"
                              onClick={() => saveEditing(student.id)}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 transition-colors hover:bg-emerald-500/30"
                              aria-label="Save name"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditing}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-400 transition-colors hover:text-slate-200"
                              aria-label="Cancel edit"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                          {editingError && (
                            <p className="text-xs text-red-400">{editingError}</p>
                          )}
                        </div>
                      ) : (
                        <>
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                              {String(globalIndex + 1).padStart(2, '0')}
                            </span>
                            {hasCustomScore && <MiniTrafficLight status={student.status} />}
                            <div className="min-w-0 flex-1">
                              <p
                                className="truncate text-sm font-medium text-slate-100"
                                title={student.name}
                              >
                                {student.name}
                              </p>
                              {hasCustomScore && (
                                <p className="text-xs text-slate-400 font-mono tabular-nums">
                                  {getStatusLabel(student.status)}
                                  {student.points > 0 ? ` · +${student.points}` : ''}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditing(student)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                              aria-label={`Edit ${student.name}`}
                              title="Edit name"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteStudent(student.id)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-500/15 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                              aria-label={`Delete ${student.name}`}
                              title="Delete apprentice"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      <ConfirmModal
        isOpen={isClearModalOpen}
        title="Clear entire roster?"
        message="Some apprentices currently have assigned traffic light changes or points. Clearing the list will remove all apprentices and their scores."
        confirmLabel="Clear Roster"
        onConfirm={executeClearAll}
        onCancel={() => setIsClearModalOpen(false)}
      />
    </div>
  );
};
