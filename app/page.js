'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import ErrorAlert from '@/components/common/ErrorAlert';
import SearchInput from '@/components/common/SearchInput';
import AppShell from '@/components/layout/AppShell';
import PageHeader from '@/components/layout/PageHeader';
import StudentFormDialog, { EMPTY_STUDENT_FORM } from '@/components/students/StudentFormDialog';
import StudentsTable from '@/components/students/StudentsTable';
import { Button } from '@/components/ui/button';
import { requestJson } from '@/lib/api-client';
import { pluralize } from '@/lib/format';

const NEW_STUDENT = 'new';

function toForm(student) {
  const { studentId, name, email, className, status } = student;
  return { studentId, name, email, className, status, password: '' };
}

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_STUDENT_FORM);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadStudents() {
    setLoading(true);
    try {
      const data = await requestJson('/api/students', { fallbackError: 'Could not load students.' });
      setStudents(data.students);
      setError('');
    } catch (cause) {
      setStudents([]);
      setError(cause.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  const visibleStudents = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return students;
    return students.filter((student) =>
      [student.name, student.studentId, student.email, student.className].some((value) =>
        value.toLowerCase().includes(normalized),
      ),
    );
  }, [students, query]);

  const activeCount = students.filter((student) => student.status === 'Active').length;
  const classCount = new Set(students.map((student) => student.className)).size;
  const summary = loading
    ? 'Loading class list…'
    : `${pluralize(students.length, 'student')}, ${activeCount} active, across ${pluralize(classCount, 'class', 'classes')}.`;

  function openForm(student = null) {
    setError('');
    setNotice('');
    setForm(student ? toForm(student) : EMPTY_STUDENT_FORM);
    setEditing(student || NEW_STUDENT);
  }

  async function saveStudent(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const isNew = editing === NEW_STUDENT;
    try {
      await requestJson(isNew ? '/api/students' : `/api/students/${editing._id}`, {
        method: isNew ? 'POST' : 'PATCH',
        body: form,
        fallbackError: 'Could not save this student.',
      });
      setEditing(null);
      setNotice(isNew ? 'Student added.' : 'Student details updated.');
      await loadStudents();
    } catch (cause) {
      setError(cause.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteStudent(student) {
    setNotice('');
    setError('');
    setDeleting(true);
    try {
      await requestJson(`/api/students/${student._id}`, {
        method: 'DELETE',
        fallbackError: 'Could not delete this student.',
      });
      setNotice(`${student.name} was removed.`);
      await loadStudents();
    } catch (cause) {
      setError(cause.message);
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  }

  return (
    <AppShell>
      <PageHeader title="Students" description={summary}>
        <Button asChild variant="outline">
          <Link href="/attendance">Take attendance</Link>
        </Button>
        <Button onClick={() => openForm()}>
          <Plus />
          Add student
        </Button>
      </PageHeader>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          className="sm:max-w-xs"
          placeholder="Search by name, ID, email or class"
          aria-label="Search students"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {!loading && query && (
          <p className="text-sm text-muted-foreground">
            {visibleStudents.length} of {students.length} shown
          </p>
        )}
      </div>

      {notice && (
        <p className="mb-4 text-sm text-success" role="status">
          {notice}
        </p>
      )}
      {!editing && <ErrorAlert className="mb-4" message={error} onRetry={loadStudents} />}

      <StudentsTable
        students={visibleStudents}
        loading={loading}
        emptyMessage={
          students.length
            ? 'No students match this search.'
            : 'No students yet. Add your first student to start the class list.'
        }
        onEdit={openForm}
        onDelete={setPendingDelete}
      />

      <StudentFormDialog
        open={Boolean(editing)}
        isNew={editing === NEW_STUDENT}
        form={form}
        onChange={setForm}
        error={error}
        saving={saving}
        onSubmit={saveStudent}
        onClose={() => setEditing(null)}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) setPendingDelete(null);
        }}
        title={`Delete ${pendingDelete?.name ?? 'student'}?`}
        description="This removes the student from the class list. It can’t be undone."
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={() => deleteStudent(pendingDelete)}
      />
    </AppShell>
  );
}
