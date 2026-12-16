export const LOW_ATTENDANCE_PERCENT = 75;

export function attendancePercent(present, sessions) {
  return sessions ? Math.round((present / sessions) * 100) : 0;
}

export function byRateThenStudentId(a, b) {
  return b.attendancePercent - a.attendancePercent || a.studentId.localeCompare(b.studentId);
}

export function byStudentId(a, b) {
  return a.studentId.trim().toLowerCase().localeCompare(b.studentId.trim().toLowerCase());
}
