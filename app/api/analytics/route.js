import { NextResponse } from 'next/server';
import { HashTable } from '@/algorithms/hashTable';
import { mergeSort } from '@/algorithms/mergeSort';
import { attendancePercent, byRateThenStudentId } from '@/lib/attendance';
import { connectToDatabase } from '@/lib/server/db';
import { isMissingDatabaseUri, jsonError, readErrorStatus } from '@/lib/server/http';
import { isValidMonth } from '@/lib/server/validation';
import Attendance from '@/models/Attendance';
import Student from '@/models/Student';

export const runtime = 'nodejs';

function emptyTotals() {
  return { sessions: 0, present: 0, absent: 0 };
}

export async function GET(request) {
  const month = new URL(request.url).searchParams.get('month') || new Date().toISOString().slice(0, 7);
  if (!isValidMonth(month)) return jsonError('Month must use YYYY-MM format.', 400);

  try {
    await connectToDatabase();
    const students = await Student.find({ status: 'Active' }).select('studentId name className').lean();
    const studentByObjectId = new HashTable();
    for (const student of students) {
      student._id = student._id.toString();
      studentByObjectId.set(student._id, student);
    }

    const allRecords = students.length
      ? await Attendance.find({ student: { $in: students.map((student) => student._id) } })
          .select('student date status')
          .lean()
      : [];
    const firstDay = new Date(`${month}-01T00:00:00.000Z`);
    const nextMonth = new Date(Date.UTC(firstDay.getUTCFullYear(), firstDay.getUTCMonth() + 1, 1));
    const monthlyRecords = allRecords.filter((record) => record.date >= firstDay && record.date < nextMonth);

    const allTotals = new HashTable();
    const monthlyTotals = new HashTable();
    const dailyTotals = new HashTable();
    const sessionDays = new HashTable();
    for (const record of allRecords) {
      const student = studentByObjectId.get(record.student.toString());
      if (!student) continue;
      const totals = allTotals.get(student.studentId) || emptyTotals();
      totals.sessions += 1;
      totals[record.status === 'Present' ? 'present' : 'absent'] += 1;
      allTotals.set(student.studentId, totals);
      sessionDays.set(record.date.toISOString().slice(0, 10), true);
    }
    for (const record of monthlyRecords) {
      const student = studentByObjectId.get(record.student.toString());
      if (!student) continue;
      const studentTotals = monthlyTotals.get(student.studentId) || emptyTotals();
      studentTotals.sessions += 1;
      studentTotals[record.status === 'Present' ? 'present' : 'absent'] += 1;
      monthlyTotals.set(student.studentId, studentTotals);

      const key = record.date.toISOString().slice(0, 10);
      const day = dailyTotals.get(key) || emptyTotals();
      day.sessions += 1;
      day[record.status === 'Present' ? 'present' : 'absent'] += 1;
      dailyTotals.set(key, day);
    }

    const rows = students.map((student) => {
      const totals = allTotals.get(student.studentId) || emptyTotals();
      const monthly = monthlyTotals.get(student.studentId) || emptyTotals();
      return {
        studentId: student.studentId,
        name: student.name,
        className: student.className,
        sessions: totals.sessions,
        present: totals.present,
        absent: totals.absent,
        attendancePercent: attendancePercent(totals.present, totals.sessions),
        monthPresent: monthly.present,
        monthAbsent: monthly.absent,
      };
    });
    const ranked = mergeSort(rows, byRateThenStudentId).map((student, index) => ({ ...student, rank: index + 1 }));

    const classTotals = new HashTable();
    for (const student of rows) {
      const totals = classTotals.get(student.className) || { sessions: 0, present: 0, students: 0 };
      totals.sessions += student.sessions;
      totals.present += student.present;
      totals.students += 1;
      classTotals.set(student.className, totals);
    }
    const classes = mergeSort(
      classTotals.entries().map(([name, totals]) => ({
        name,
        students: totals.students,
        attendancePercent: attendancePercent(totals.present, totals.sessions),
      })),
      (a, b) => b.attendancePercent - a.attendancePercent || a.name.localeCompare(b.name),
    );

    const trend = mergeSort(
      dailyTotals.entries().map(([date, totals]) => ({
        date,
        day: String(Number(date.slice(-2))),
        present: totals.present,
        absent: totals.absent,
        attendancePercent: attendancePercent(totals.present, totals.sessions),
      })),
      (a, b) => a.date.localeCompare(b.date),
    );
    const marked = monthlyRecords.length;
    const present = monthlyRecords.filter((record) => record.status === 'Present').length;
    const absent = marked - present;
    const overallSessions = allRecords.length;
    const overallPresent = allRecords.filter((record) => record.status === 'Present').length;

    return NextResponse.json({
      month,
      summary: {
        students: students.length,
        overallPercent: attendancePercent(overallPresent, overallSessions),
        sessions: sessionDays.size,
        monthlyPresent: present,
        monthlyAbsent: absent,
        monthlyUnmarked: Math.max(0, students.length * dailyTotals.size - marked),
      },
      trend,
      distribution: [
        { name: 'Present', value: present },
        { name: 'Absent', value: absent },
        { name: 'Unmarked', value: Math.max(0, students.length * dailyTotals.size - marked) },
      ],
      classes,
      ranking: ranked,
    });
  } catch (error) {
    const message = isMissingDatabaseUri(error)
      ? 'Database connection is not configured.'
      : 'Could not load analytics. Check the database connection and try again.';
    return jsonError(message, readErrorStatus(error));
  }
}
