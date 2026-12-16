'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function sameDay(first, second) {
  return (
    first &&
    second &&
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

export function Calendar({ selected, onSelect, month, onMonthChange, today = new Date(), disabled }) {
  const visibleMonth = new Date(month.getFullYear(), month.getMonth(), 1);
  const monthStart = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  const gridStart = new Date(monthStart);
  gridStart.setDate(1 - monthStart.getDay());
  const days = Array.from({ length: 42 }, (_, index) => {
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + index);
    return day;
  });
  const monthTitle = visibleMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  function shiftMonth(amount) {
    onMonthChange(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + amount, 1));
  }

  return (
    <div className="w-[17rem]">
      <div className="mb-2 flex items-center justify-between">
        <span className="pl-1 text-sm font-medium" aria-live="polite">
          {monthTitle}
        </span>
        <div className="flex gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Previous month"
            onClick={() => shiftMonth(-1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Next month"
            onClick={() => shiftMonth(1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-0.5" role="grid" aria-label={monthTitle}>
        {weekdays.map((day) => (
          <span key={day} className="grid h-8 place-items-center text-xs text-muted-foreground" role="columnheader">
            {day}
          </span>
        ))}
        {days.map((day) => {
          const outside = day.getMonth() !== visibleMonth.getMonth();
          const isSelected = sameDay(day, selected);
          const isToday = sameDay(day, today);
          const label = day.toLocaleDateString(undefined, { dateStyle: 'full' });
          const isDisabled = Boolean(disabled?.(day));
          return (
            <button
              key={day.toISOString()}
              type="button"
              role="gridcell"
              aria-label={label}
              aria-selected={isSelected}
              aria-current={isToday ? 'date' : undefined}
              className={cn(
                'grid aspect-square w-full place-items-center rounded-md text-sm tabular-nums transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-30',
                outside && 'text-muted-foreground/50',
                isToday &&
                  !isSelected &&
                  'font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4',
                isSelected && 'bg-primary font-medium text-primary-foreground hover:bg-primary',
              )}
              disabled={isDisabled}
              onClick={() => onSelect(day)}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
