import { NextResponse } from 'next/server';
import { HashTable } from '@/algorithms/hashTable';
import { mergeSort } from '@/algorithms/mergeSort';
import { attendancePercent, byRateThenStudentId } from '@/lib/attendance';
import { getCurrentUser } from '@/lib/server/auth';
import { connectToDatabase } from '@/lib/server/db';
import { jsonError } from '@/lib/server/http';
import Attendance from '@/models/Attendance';
import Student from '@/models/Student';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user?.student) return jsonError('Student profile is not linked.', 404);
    await connectToDatabase();
    const student = await Student.findById(user.student).select('studentId name email className status').lean();
    if (!student) return jsonError('Student profile was not found.', 404);
    const records = await Attendance.find({ student: user.student }).sort({ date: -1 }).select('date status').lean();
    const present = records.filter((record) => record.status === 'Present').length;
    const classmates = await Student.find({ status: 'Active' }).select('_id studentId').lean();
    const classById = new HashTable();
    for (const classmate of classmates) classById.set(classmate._id.toString(), classmate);
    const classRecords = classmates.length
      ? await Attendance.find({ student: { $in: classmates.map((classmate) => classmate._id) } })
          .select('student status')
          .lean()
      : [];
    const totals = new HashTable();
    for (const record of classRecords) {
      const classmate = classById.get(record.student.toString());
      if (!classmate) continue;
      const total = totals.get(classmate.studentId) || { sessions: 0, present: 0 };
      total.sessions += 1;
      if (record.status === 'Present') total.present += 1;
      totals.set(classmate.studentId, total);
    }
    const ranking = mergeSort(
      classmates.map((classmate) => {
        const total = totals.get(classmate.studentId) || { sessions: 0, present: 0 };
        return { studentId: classmate.studentId, attendancePercent: attendancePercent(total.present, total.sessions) };
      }),
      byRateThenStudentId,
    );
    const rank = ranking.findIndex((classmate) => classmate.studentId === student.studentId);
    return NextResponse.json({
      student,
      attendance: {
        sessions: records.length,
        present,
        absent: records.length - present,
        percentage: attendancePercent(present, records.length),
      },
      ranking: { rank: rank < 0 ? null : rank + 1, students: classmates.length },
      recent: records
        .slice(0, 12)
        .map((record) => ({ date: record.date.toISOString().slice(0, 10), status: record.status })),
    });
  } catch {
    return jsonError('Could not load your attendance right now.', 500);
  }
}
