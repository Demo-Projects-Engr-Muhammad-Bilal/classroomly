function Count({ children }) {
  return <span className="font-medium tabular-nums text-foreground">{children}</span>;
}

export default function AttendanceOverview({ attendance, ranking }) {
  return (
    <section aria-label="Attendance summary" className="rounded-lg border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Attendance rate</p>
          <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight">{attendance.percentage}%</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Class rank</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">
            {ranking.rank ? `${ranking.rank} of ${ranking.students}` : 'Not ranked yet'}
          </p>
        </div>
      </div>
      <div
        className="mt-5 h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={attendance.percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Attendance rate"
      >
        <div className="h-full rounded-full bg-success" style={{ width: `${attendance.percentage}%` }} />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Present <Count>{attendance.present}</Count>, absent <Count>{attendance.absent}</Count>, out of{' '}
        <Count>{attendance.sessions}</Count> recorded classes.
      </p>
    </section>
  );
}
