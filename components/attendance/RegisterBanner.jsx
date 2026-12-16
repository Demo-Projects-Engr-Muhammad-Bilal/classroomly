import { formatDate, isWeekend } from '@/lib/dates';
import { cn } from '@/lib/utils';

export default function RegisterBanner({ classLabel, date, alreadyRecorded }) {
  return (
    <div
      className={cn(
        'mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-4 py-3 text-sm',
        alreadyRecorded ? 'border-secondary bg-secondary/15' : 'bg-card',
      )}
    >
      <span className="font-medium">{classLabel}</span>
      <span className="text-muted-foreground">
        {date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      </span>
      <span className="text-muted-foreground" aria-hidden="true">
        ·
      </span>
      <span className={alreadyRecorded ? 'text-secondary-foreground' : 'text-muted-foreground'}>
        {alreadyRecorded
          ? 'Attendance already taken. You are editing the saved register.'
          : `New register. Nothing saved for ${formatDate(date)} yet.`}
      </span>
      {isWeekend(date) && <span className="text-destructive">This date is a weekend.</span>}
    </div>
  );
}
