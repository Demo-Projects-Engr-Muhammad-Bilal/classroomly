import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const OPTIONS = [
  { status: 'Present', icon: Check, selected: 'border-success bg-success text-success-foreground hover:bg-success/90' },
  {
    status: 'Absent',
    icon: X,
    selected: 'border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90',
  },
];

export default function StatusToggle({ name, value, onChange }) {
  return (
    <div className="inline-flex" role="group" aria-label={`Attendance for ${name}`}>
      {OPTIONS.map(({ status, icon: Icon, selected: selectedStyle }, index) => {
        const selected = value === status;
        return (
          <button
            key={status}
            type="button"
            tabIndex={-1}
            aria-pressed={selected}
            title={selected ? `Clear ${status.toLowerCase()} mark` : `Mark ${status.toLowerCase()}`}
            onClick={(event) => {
              event.stopPropagation();
              onChange(selected ? null : status);
            }}
            className={cn(
              'inline-flex h-9 w-[5.5rem] items-center justify-center gap-1.5 border text-sm font-medium transition-colors',
              index === 0 ? 'rounded-l-md' : '-ml-px rounded-r-md',
              selected
                ? selectedStyle
                : 'border-input bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {status}
          </button>
        );
      })}
    </div>
  );
}
