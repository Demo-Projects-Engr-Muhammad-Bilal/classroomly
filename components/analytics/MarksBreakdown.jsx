import { EmptyChart, Panel } from '@/components/analytics/Panel';
import { cn } from '@/lib/utils';

const SEGMENTS = {
  Present: { label: 'Present', color: 'bg-success' },
  Absent: { label: 'Absent', color: 'bg-destructive' },
  Unmarked: { label: 'Not marked', color: 'bg-chart-3' },
};

export default function MarksBreakdown({ distribution, monthLabel, hasMarks }) {
  const total = distribution.reduce((sum, item) => sum + item.value, 0);
  const share = (value) => (total ? (value / total) * 100 : 0);

  return (
    <Panel title="Marks this month" description="Present, absent and not marked">
      {hasMarks ? (
        <div className="mt-6">
          <div className="flex h-3 overflow-hidden rounded-full bg-muted">
            {distribution
              .filter((item) => item.value > 0)
              .map((item) => (
                <div key={item.name} className={SEGMENTS[item.name].color} style={{ width: `${share(item.value)}%` }} />
              ))}
          </div>
          <ul className="mt-5 grid gap-3 text-sm">
            {distribution.map((item) => (
              <li key={item.name} className="flex items-center gap-2.5">
                <span className={cn('size-2.5 rounded-sm', SEGMENTS[item.name].color)} aria-hidden="true" />
                <span className="text-muted-foreground">{SEGMENTS[item.name].label}</span>
                <span className="ml-auto font-medium tabular-nums">{item.value}</span>
                <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
                  {Math.round(share(item.value))}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <EmptyChart>No marks in {monthLabel}.</EmptyChart>
      )}
    </Panel>
  );
}
