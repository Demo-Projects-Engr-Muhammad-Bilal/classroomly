'use client';

import { useRef } from 'react';
import { Keyboard } from 'lucide-react';
import EmptyState from '@/components/common/EmptyState';
import StudentAvatar from '@/components/common/StudentAvatar';
import StatusToggle from '@/components/attendance/StatusToggle';
import { Skeleton } from '@/components/ui/skeleton';
import { LOW_ATTENDANCE_PERCENT } from '@/lib/attendance';
import { cn } from '@/lib/utils';

const COLUMNS = 'grid-cols-[2rem_minmax(0,1fr)] md:grid-cols-[3rem_minmax(0,1fr)_11rem_auto]';

const KEY_STATUS = { p: 'Present', a: 'Absent', backspace: null, delete: null };

function LoadingRows() {
  return Array.from({ length: 6 }, (_, index) => (
    <div key={index} className="flex items-center gap-4 border-b px-4 py-3 last:border-0">
      <Skeleton className="h-4 w-6" />
      <Skeleton className="size-9 rounded-full" />
      <Skeleton className="h-4 w-40" />
      <Skeleton className="ml-auto h-9 w-44" />
    </div>
  ));
}

function OverallRate({ student }) {
  if (!student.sessions) {
    return (
      <span className="text-muted-foreground">
        — <span className="ml-1 text-xs">No records</span>
      </span>
    );
  }
  const low = student.attendancePercent < LOW_ATTENDANCE_PERCENT;
  return (
    <>
      <span className={cn('font-medium tabular-nums', low && 'text-destructive')}>{student.attendancePercent}%</span>
      <span className="ml-2 text-xs text-muted-foreground">
        {student.present}/{student.sessions} days
      </span>
      {low && <span className="ml-2 text-xs text-destructive md:ml-0 md:block">Below {LOW_ATTENDANCE_PERCENT}%</span>}
    </>
  );
}

export default function RegisterList({
  students,
  rollNumberOf,
  statusOf,
  isEdited,
  showClass,
  loading,
  emptyMessage,
  label,
  onStatusChange,
}) {
  const rowRefs = useRef({});

  function focusRow(index) {
    const student = students[Math.max(0, Math.min(index, students.length - 1))];
    if (student) rowRefs.current[student.studentId]?.focus();
  }

  function handleKeyDown(event, student, index) {
    const key = event.key.toLowerCase();
    if (key in KEY_STATUS) {
      event.preventDefault();
      onStatusChange(student.studentId, KEY_STATUS[key]);
      if (KEY_STATUS[key]) focusRow(index + 1);
    } else if (key === 'arrowdown' || key === 'arrowup') {
      event.preventDefault();
      focusRow(index + (key === 'arrowdown' ? 1 : -1));
    }
  }

  return (
    <>
      <div className="overflow-hidden rounded-lg border bg-card">
        <div
          className={cn(
            'hidden items-center gap-4 border-b px-4 py-3 text-sm font-medium text-muted-foreground md:grid',
            COLUMNS,
          )}
        >
          <span>No.</span>
          <span>Student</span>
          <span>Overall rate</span>
          <span className="w-[11rem] text-center">Today</span>
        </div>
        {loading && <LoadingRows />}
        {!loading && students.length === 0 && <EmptyState>{emptyMessage}</EmptyState>}
        {!loading && students.length > 0 && (
          <ul aria-label={label}>
            {students.map((student, index) => {
              const status = statusOf(student);
              return (
                <li
                  key={student.studentId}
                  ref={(node) => {
                    rowRefs.current[student.studentId] = node;
                  }}
                  tabIndex={0}
                  onKeyDown={(event) => handleKeyDown(event, student, index)}
                  aria-label={`${student.name}, ${status ? status.toLowerCase() : 'not marked'}`}
                  className={cn(
                    'grid items-center gap-x-4 gap-y-3 border-b px-4 py-3 outline-none transition-colors last:border-0',
                    'focus-visible:bg-accent/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                    COLUMNS,
                    status === 'Present' && 'bg-success/[0.06]',
                    status === 'Absent' && 'bg-destructive/[0.06]',
                  )}
                >
                  <span className="text-sm tabular-nums text-muted-foreground">{rollNumberOf(student)}</span>
                  <div className="flex min-w-0 items-center gap-3">
                    <StudentAvatar name={student.name} className="size-9" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{student.name}</p>
                      <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="tabular-nums">{student.studentId}</span>
                        {showClass && <span>· {student.className}</span>}
                        {isEdited(student) && (
                          <span className="font-medium text-primary-foreground dark:text-primary">· Unsaved</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="col-start-2 whitespace-nowrap text-sm md:col-start-auto">
                    <OverallRate student={student} />
                  </div>
                  <div className="col-start-2 md:col-start-auto">
                    <StatusToggle
                      name={student.name}
                      value={status}
                      onChange={(value) => onStatusChange(student.studentId, value)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <p className="mt-3 hidden items-center gap-2 text-xs text-muted-foreground md:flex">
        <Keyboard className="size-3.5" aria-hidden="true" />
        Click a student, then press P for present or A for absent. It moves to the next student. Backspace clears a
        mark.
      </p>
    </>
  );
}
