export function toDateValue(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function todayValue() {
  return toDateValue(new Date());
}

export function thisMonthValue() {
  return todayValue().slice(0, 7);
}

export function fromDateValue(value) {
  return new Date(`${value}T12:00:00`);
}

export function firstOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function isAfterToday(day) {
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);
  return day > endOfToday;
}

export function isWeekend(date) {
  return date.getDay() === 0 || date.getDay() === 6;
}

export function formatDate(date, style = 'medium') {
  return date.toLocaleDateString(undefined, { dateStyle: style });
}
