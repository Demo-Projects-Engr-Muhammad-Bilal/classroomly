'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import ClassRateChart from '@/components/analytics/ClassRateChart';
import DailyRateChart from '@/components/analytics/DailyRateChart';
import MarksBreakdown from '@/components/analytics/MarksBreakdown';
import SummaryStrip from '@/components/analytics/SummaryStrip';
import TopStudentsTable from '@/components/analytics/TopStudentsTable';
import ErrorAlert from '@/components/common/ErrorAlert';
import AppShell from '@/components/layout/AppShell';
import PageHeader from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { requestJson } from '@/lib/api-client';
import { downloadCsv } from '@/lib/csv';
import { thisMonthValue } from '@/lib/dates';
import { cn } from '@/lib/utils';

const CSV_COLUMNS = [
  'Rank',
  'Student ID',
  'Student',
  'Class',
  'Attendance %',
  'Present days',
  'Absent days',
  'Recorded days',
];

function AnalyticsSkeleton() {
  return (
    <div className="grid gap-6" role="status" aria-label="Loading attendance analytics">
      <Skeleton className="h-16 w-full" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-72 lg:col-span-2" />
        <Skeleton className="h-72" />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export default function AnalyticsPage() {
  const [month, setMonth] = useState(thisMonthValue);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(
        await requestJson(`/api/analytics?month=${encodeURIComponent(month)}`, {
          fallbackError: 'Could not load analytics.',
        }),
      );
    } catch (cause) {
      setError(cause.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    load();
  }, [load]);

  function exportReport() {
    if (!data) return;
    const header = [...CSV_COLUMNS, `${month} present`, `${month} absent`];
    const rows = data.ranking.map((student) => [
      student.rank,
      student.studentId,
      student.name,
      student.className,
      student.attendancePercent,
      student.present,
      student.absent,
      student.sessions,
      student.monthPresent,
      student.monthAbsent,
    ]);
    downloadCsv(`classroomly-attendance-${month}.csv`, [header, ...rows]);
  }

  const monthLabel = new Date(`${month}-01T12:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const monthName = monthLabel.split(' ')[0];

  return (
    <AppShell>
      <PageHeader title="Analytics" description="Attendance trends, class comparison and student ranking.">
        <div className="grid gap-1.5">
          <Label htmlFor="analytics-month" className="text-xs text-muted-foreground">
            Month
          </Label>
          <Input
            id="analytics-month"
            type="month"
            className="w-44"
            value={month}
            onChange={(event) => setMonth(event.target.value || thisMonthValue())}
          />
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={load}
          disabled={loading}
          aria-label="Refresh analytics"
          title="Refresh"
        >
          <RefreshCw className={cn(loading && 'animate-spin')} />
        </Button>
        <Button variant="outline" onClick={exportReport} disabled={!data || data.ranking.length === 0}>
          <Download />
          Export CSV
        </Button>
      </PageHeader>

      <ErrorAlert className="mb-6" message={error} onRetry={load} />
      {loading && !data && <AnalyticsSkeleton />}
      {data && (
        <div className="grid gap-6">
          <SummaryStrip summary={data.summary} monthName={monthName} />
          <div className="grid gap-6 lg:grid-cols-3">
            <DailyRateChart
              trend={data.trend}
              monthLabel={monthLabel}
              monthName={monthName}
              className="lg:col-span-2"
            />
            <MarksBreakdown
              distribution={data.distribution}
              monthLabel={monthLabel}
              hasMarks={data.summary.monthlyPresent + data.summary.monthlyAbsent > 0}
            />
          </div>
          <ClassRateChart classes={data.classes} />
          <TopStudentsTable ranking={data.ranking} />
        </div>
      )}
    </AppShell>
  );
}
