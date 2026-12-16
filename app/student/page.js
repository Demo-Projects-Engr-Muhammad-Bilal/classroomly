'use client';

import { useEffect, useState } from 'react';
import ErrorAlert from '@/components/common/ErrorAlert';
import AppShell from '@/components/layout/AppShell';
import PageHeader from '@/components/layout/PageHeader';
import AttendanceOverview from '@/components/student/AttendanceOverview';
import RecentClassesTable from '@/components/student/RecentClassesTable';
import { Skeleton } from '@/components/ui/skeleton';
import { requestJson } from '@/lib/api-client';

function describeStudent(student) {
  if (!student) return 'Your attendance summary and recent classes.';
  const parts = [student.studentId, student.className];
  if (student.status !== 'Active') parts.push(student.status);
  return parts.join(' · ');
}

export default function StudentPortalPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    requestJson('/api/student/me', { fallbackError: 'Could not load your attendance.' })
      .then(setData)
      .catch((cause) => setError(cause.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <PageHeader title={data?.student.name ?? 'Your attendance'} description={describeStudent(data?.student)} />
      <ErrorAlert className="mb-6" message={error} />

      {loading && (
        <div className="grid gap-6" role="status" aria-label="Loading attendance">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-48 w-full" />
          <span className="sr-only">Loading your attendance…</span>
        </div>
      )}
      {!loading && data && (
        <div className="grid gap-8">
          <AttendanceOverview attendance={data.attendance} ranking={data.ranking} />
          <RecentClassesTable records={data.recent} />
        </div>
      )}
    </AppShell>
  );
}
