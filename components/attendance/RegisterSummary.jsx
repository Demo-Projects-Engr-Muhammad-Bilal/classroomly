import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

function FilterTab({ label, count, tone, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'flex min-w-0 flex-1 flex-col items-start rounded-md px-3 py-2 text-left transition-colors sm:flex-none sm:px-4',
        active ? 'bg-background shadow-sm ring-1 ring-border' : 'hover:bg-background/60',
      )}
    >
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={cn('text-lg font-semibold tabular-nums', tone)}>{count}</span>
    </button>
  );
}

function share(part, total) {
  return total ? (part / total) * 100 : 0;
}

export default function RegisterSummary({ counts, filter, onFilterChange, loading }) {
  const markedPercent = Math.round(share(counts.present + counts.absent, counts.total));
  const tabs = [
    { value: 'all', label: 'Students', count: counts.total },
    {
      value: 'unmarked',
      label: 'Not marked',
      count: counts.unmarked,
      tone: counts.unmarked ? 'text-foreground' : 'text-muted-foreground',
    },
    { value: 'Present', label: 'Present', count: counts.present, tone: 'text-success' },
    { value: 'Absent', label: 'Absent', count: counts.absent, tone: 'text-destructive' },
  ];

  return (
    <section aria-label="Register summary" className="mb-4 rounded-lg border bg-muted/60 p-1.5">
      {loading ? (
        <Skeleton className="m-2 h-10 w-72" />
      ) : (
        <>
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <FilterTab
                key={tab.value}
                {...tab}
                active={filter === tab.value}
                onClick={() => onFilterChange(tab.value)}
              />
            ))}
          </div>
          <div
            className="mx-2 mb-1.5 mt-2 flex h-1.5 overflow-hidden rounded-full bg-background"
            role="progressbar"
            aria-valuenow={markedPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Students marked"
          >
            <div className="bg-success transition-all" style={{ width: `${share(counts.present, counts.total)}%` }} />
            <div
              className="bg-destructive transition-all"
              style={{ width: `${share(counts.absent, counts.total)}%` }}
            />
          </div>
        </>
      )}
    </section>
  );
}
