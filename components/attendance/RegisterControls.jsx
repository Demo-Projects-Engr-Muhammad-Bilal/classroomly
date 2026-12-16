'use client';

import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { firstOfMonth, formatDate, isAfterToday } from '@/lib/dates';

export const ALL_CLASSES = '__all__';

export default function RegisterControls({
  classes,
  classFilter,
  onClassChange,
  date,
  onDateSelect,
  onToday,
  isToday,
  disabled,
}) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => firstOfMonth(date));

  function openCalendar(open) {
    if (open) setCalendarMonth(firstOfMonth(date));
    setCalendarOpen(open);
  }

  function selectDay(day) {
    if (isAfterToday(day)) return;
    setCalendarOpen(false);
    onDateSelect(day);
  }

  return (
    <>
      <div className="grid gap-1.5">
        <Label htmlFor="class-filter" className="text-xs text-muted-foreground">
          Class
        </Label>
        <select
          id="class-filter"
          className="h-10 w-40 rounded-md border border-input bg-background px-3 text-sm disabled:opacity-50 sm:w-44"
          value={classFilter ?? ''}
          disabled={disabled || classes.length === 0}
          onChange={(event) => onClassChange(event.target.value)}
        >
          {classes.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
          {classes.length > 1 && <option value={ALL_CLASSES}>All classes</option>}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="class-date" className="text-xs text-muted-foreground">
          Date
        </Label>
        <div className="flex gap-2">
          <Popover open={calendarOpen} onOpenChange={openCalendar}>
            <PopoverTrigger asChild>
              <Button
                id="class-date"
                variant="outline"
                className="w-40 justify-start font-normal sm:w-44"
                aria-label={`Date: ${formatDate(date)}`}
              >
                <CalendarDays className="text-muted-foreground" />
                {formatDate(date)}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end">
              <Calendar
                selected={date}
                month={calendarMonth}
                onMonthChange={setCalendarMonth}
                onSelect={selectDay}
                disabled={isAfterToday}
              />
            </PopoverContent>
          </Popover>
          {!isToday && (
            <Button variant="ghost" onClick={onToday}>
              Today
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
