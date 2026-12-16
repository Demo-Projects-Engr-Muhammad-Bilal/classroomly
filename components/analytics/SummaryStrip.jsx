function Figure({ label, value, detail }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{value}</dd>
      {detail && <dd className="mt-0.5 text-xs text-muted-foreground">{detail}</dd>}
    </div>
  );
}

export default function SummaryStrip({ summary, monthName }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-lg border bg-card p-5 md:grid-cols-4">
      <Figure label="Overall attendance" value={`${summary.overallPercent}%`} detail="All recorded class dates" />
      <Figure label="Active students" value={summary.students} />
      <Figure label="Class dates recorded" value={summary.sessions} />
      <Figure
        label={`Marks in ${monthName}`}
        value={summary.monthlyPresent + summary.monthlyAbsent}
        detail={`${summary.monthlyPresent} present, ${summary.monthlyAbsent} absent`}
      />
    </dl>
  );
}
