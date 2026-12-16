'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { binarySearch } from '@/algorithms/binarySearch';
import { mergeSort } from '@/algorithms/mergeSort';
import RegisterBanner from '@/components/attendance/RegisterBanner';
import RegisterControls, { ALL_CLASSES } from '@/components/attendance/RegisterControls';
import RegisterList from '@/components/attendance/RegisterList';
import RegisterSummary from '@/components/attendance/RegisterSummary';
import SaveBar from '@/components/attendance/SaveBar';
import UnmarkedDialog from '@/components/attendance/UnmarkedDialog';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import ErrorAlert from '@/components/common/ErrorAlert';
import SearchInput from '@/components/common/SearchInput';
import AppShell from '@/components/layout/AppShell';
import PageHeader from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { useUnsavedChangesWarning } from '@/hooks/useUnsavedChangesWarning';
import { requestJson } from '@/lib/api-client';
import { byStudentId } from '@/lib/attendance';
import { formatDate, fromDateValue, toDateValue, todayValue } from '@/lib/dates';
import { pluralize } from '@/lib/format';

function emptyMessage({ hasStudents, query, filter }) {
  if (!hasStudents) return 'No active students yet. Add students on the Students page first.';
  if (query) return 'No student in this class matches your search.';
  if (filter === 'unmarked') return 'Everyone in this class is marked.';
  return `No students marked ${filter.toLowerCase()}.`;
}

export default function AttendancePage() {
  const [date, setDate] = useState(todayValue);
  const [students, setStudents] = useState([]);
  const [statuses, setStatuses] = useState({});
  const [savedStatuses, setSavedStatuses] = useState({});
  const [classFilter, setClassFilter] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pendingDate, setPendingDate] = useState(null);
  const [unmarkedPrompt, setUnmarkedPrompt] = useState(false);

  const loadAttendance = useCallback(async (selectedDate) => {
    setLoading(true);
    setError('');
    try {
      const data = await requestJson(`/api/attendance?date=${encodeURIComponent(selectedDate)}`, {
        fallbackError: 'Could not load attendance.',
      });
      const loadedStatuses = Object.fromEntries(data.students.map((student) => [student.studentId, student.status]));
      setStudents(data.students);
      setStatuses(loadedStatuses);
      setSavedStatuses(loadedStatuses);
    } catch (cause) {
      setError(cause.message);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAttendance(date);
  }, [date, loadAttendance]);

  const sortedById = useMemo(() => mergeSort(students, byStudentId), [students]);
  const classes = useMemo(
    () => mergeSort([...new Set(students.map((student) => student.className))], (a, b) => a.localeCompare(b)),
    [students],
  );

  useEffect(() => {
    if (!classes.length) return;
    if (classFilter === null || (classFilter !== ALL_CLASSES && !classes.includes(classFilter)))
      setClassFilter(classes[0]);
  }, [classes, classFilter]);

  const roster = useMemo(
    () =>
      !classFilter || classFilter === ALL_CLASSES
        ? sortedById
        : sortedById.filter((student) => student.className === classFilter),
    [sortedById, classFilter],
  );

  const statusOf = useCallback((student) => statuses[student.studentId] ?? null, [statuses]);
  const isEdited = useCallback(
    (student) => statusOf(student) !== (savedStatuses[student.studentId] ?? null),
    [statusOf, savedStatuses],
  );

  const counts = useMemo(() => {
    const present = roster.filter((student) => statusOf(student) === 'Present').length;
    const absent = roster.filter((student) => statusOf(student) === 'Absent').length;
    return { total: roster.length, present, absent, unmarked: roster.length - present - absent };
  }, [roster, statusOf]);

  const visibleStudents = useMemo(() => {
    const value = query.trim().toLowerCase();
    let list = roster;
    if (value) {
      const exact = binarySearch(sortedById, value, (student) => student.studentId);
      list =
        exact && roster.includes(exact)
          ? [exact]
          : roster.filter((student) =>
              [student.studentId, student.name].some((field) => field.toLowerCase().includes(value)),
            );
    }
    if (statusFilter === 'unmarked') return list.filter((student) => !statusOf(student));
    if (statusFilter !== 'all') return list.filter((student) => statusOf(student) === statusFilter);
    return list;
  }, [query, roster, sortedById, statusFilter, statusOf]);

  const unmarkedStudents = useMemo(() => roster.filter((student) => !statusOf(student)), [roster, statusOf]);
  const editedCount = useMemo(() => students.filter(isEdited).length, [students, isEdited]);
  const hasChanges = editedCount > 0;
  const selectedDate = fromDateValue(date);
  const classLabel = classFilter === ALL_CLASSES ? 'All classes' : classFilter;
  const alreadyRecorded = roster.some((student) => savedStatuses[student.studentId]);
  const actionsDisabled = loading || saving || roster.length === 0;

  useUnsavedChangesWarning(hasChanges);

  function setStatus(studentId, status) {
    setNotice('');
    setStatuses((current) => ({ ...current, [studentId]: status }));
  }

  function markRoster(status, { onlyUnmarked = false } = {}) {
    setNotice('');
    setStatuses((current) => {
      const next = { ...current };
      for (const student of roster) {
        if (!onlyUnmarked || !next[student.studentId]) next[student.studentId] = status;
      }
      return next;
    });
  }

  function requestDate(nextValue) {
    if (nextValue === date) return;
    if (hasChanges) {
      setPendingDate(nextValue);
      return;
    }
    setNotice('');
    setDate(nextValue);
  }

  function changeClass(value) {
    setClassFilter(value);
    setStatusFilter('all');
    setQuery('');
  }

  async function saveAttendance(overrides = {}) {
    setUnmarkedPrompt(false);
    const nextStatuses = { ...statuses, ...overrides };
    const records = students
      .filter((student) => (nextStatuses[student.studentId] ?? null) !== (savedStatuses[student.studentId] ?? null))
      .map((student) => ({ studentId: student.studentId, status: nextStatuses[student.studentId] ?? null }));
    if (records.length === 0) return;

    setSaving(true);
    setError('');
    setNotice('');
    try {
      await requestJson('/api/attendance', {
        method: 'POST',
        body: { date, records },
        fallbackError: 'Could not save attendance.',
      });
      setNotice(`Attendance saved for ${formatDate(selectedDate)}.`);
      await loadAttendance(date);
    } catch (cause) {
      setError(cause.message);
    } finally {
      setSaving(false);
    }
  }

  function requestSave() {
    if (unmarkedStudents.length) setUnmarkedPrompt(true);
    else saveAttendance();
  }

  return (
    <AppShell>
      <PageHeader title="Attendance" description="Choose a class and date, mark every student, then save the register.">
        <RegisterControls
          classes={classes}
          classFilter={classFilter}
          onClassChange={changeClass}
          date={selectedDate}
          onDateSelect={(day) => requestDate(toDateValue(day))}
          onToday={() => requestDate(todayValue())}
          isToday={date === todayValue()}
          disabled={loading}
        />
      </PageHeader>

      {!loading && roster.length > 0 && (
        <RegisterBanner classLabel={classLabel} date={selectedDate} alreadyRecorded={alreadyRecorded} />
      )}

      <RegisterSummary counts={counts} filter={statusFilter} onFilterChange={setStatusFilter} loading={loading} />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput
          className="lg:max-w-xs"
          placeholder="Find by name or student ID"
          aria-label="Search the register"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={actionsDisabled || counts.unmarked === 0}
            onClick={() => markRoster('Present', { onlyUnmarked: true })}
          >
            Mark remaining present
          </Button>
          <Button variant="outline" size="sm" disabled={actionsDisabled} onClick={() => markRoster('Present')}>
            All present
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={actionsDisabled || counts.unmarked === counts.total}
            onClick={() => markRoster(null)}
          >
            Clear marks
          </Button>
        </div>
      </div>

      {notice && (
        <p className="mb-4 text-sm text-success" role="status">
          {notice}
        </p>
      )}
      <ErrorAlert className="mb-4" message={error} onRetry={() => loadAttendance(date)} />

      <RegisterList
        students={visibleStudents}
        rollNumberOf={(student) => roster.indexOf(student) + 1}
        statusOf={statusOf}
        isEdited={isEdited}
        showClass={classFilter === ALL_CLASSES}
        loading={loading}
        label={`Register for ${classLabel}`}
        emptyMessage={emptyMessage({ hasStudents: students.length > 0, query, filter: statusFilter })}
        onStatusChange={setStatus}
      />

      {!loading && roster.length > 0 && (
        <SaveBar
          marked={counts.present + counts.absent}
          total={counts.total}
          unsavedCount={editedCount}
          saving={saving}
          disabled={loading}
          onDiscard={() => {
            setStatuses(savedStatuses);
            setNotice('');
          }}
          onSave={requestSave}
        />
      )}

      <ConfirmDialog
        open={Boolean(pendingDate)}
        onOpenChange={(open) => {
          if (!open) setPendingDate(null);
        }}
        title="Discard unsaved marks?"
        description={`You have ${pluralize(editedCount, 'unsaved change')} for ${formatDate(selectedDate)}. Changing the date will lose them.`}
        confirmLabel="Discard and change date"
        onConfirm={() => {
          setNotice('');
          setDate(pendingDate);
          setPendingDate(null);
        }}
      />

      <UnmarkedDialog
        open={unmarkedPrompt}
        onOpenChange={setUnmarkedPrompt}
        students={unmarkedStudents}
        onSaveAsIs={() => saveAttendance()}
        onMarkPresentAndSave={() =>
          saveAttendance(Object.fromEntries(unmarkedStudents.map((student) => [student.studentId, 'Present'])))
        }
      />
    </AppShell>
  );
}
