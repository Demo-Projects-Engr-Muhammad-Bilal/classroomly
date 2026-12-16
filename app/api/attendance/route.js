import { NextResponse } from 'next/server';
import { binarySearch } from '@/algorithms/binarySearch';
import { HashTable } from '@/algorithms/hashTable';
import { mergeSort } from '@/algorithms/mergeSort';
import { attendancePercent, byRateThenStudentId, byStudentId } from '@/lib/attendance';
import { connectToDatabase } from '@/lib/server/db';
import {
  databaseErrorMessage,
  jsonError,
  logDatabaseError,
  readErrorStatus,
  writeErrorStatus,
} from '@/lib/server/http';
import { isValidDate, startOfUtcDay } from '@/lib/server/validation';
import Attendance from '@/models/Attendance';
import Student from '@/models/Student';

export const runtime = 'nodejs';

function attendanceErrorMessage(error) {
  return databaseErrorMessage(error, {
    duplicate: 'Attendance already exists for one or more students on this date.',
    missingUri: 'Add MONGODB_URI to .env to connect the attendance database.',
    fallback: 'Could not reach the database. Check the connection and try again.',
  });
}

export async function GET(request) {
  const requestedDate = new URL(request.url).searchParams.get('date') || new Date().toISOString().slice(0, 10);
  if (!isValidDate(requestedDate)) return jsonError('Date must use YYYY-MM-DD format.', 400);
  try {
    await connectToDatabase();
    const students = await Student.find({ status: 'Active' }).select('studentId name className').lean();
    const byObjectId = new HashTable();
    for (const student of students) {
      student._id = student._id.toString();
      byObjectId.set(student._id, student);
    }

    const allAttendance = students.length
      ? await Attendance.find({ student: { $in: students.map((student) => student._id) } })
          .select('student date status')
          .lean()
      : [];
    const currentDay = await Attendance.find({
      date: startOfUtcDay(requestedDate),
      student: { $in: students.map((student) => student._id) },
    })
      .select('student status')
      .lean();

    const totals = new HashTable();
    const dayStatuses = new HashTable();
    for (const record of allAttendance) {
      const student = byObjectId.get(record.student.toString());
      if (!student) continue;
      const current = totals.get(student.studentId) || { sessions: 0, present: 0 };
      current.sessions += 1;
      if (record.status === 'Present') current.present += 1;
      totals.set(student.studentId, current);
    }
    for (const record of currentDay) {
      const student = byObjectId.get(record.student.toString());
      if (student) dayStatuses.set(student.studentId, record.status);
    }

    const rows = students.map((student) => {
      const total = totals.get(student.studentId) || { sessions: 0, present: 0 };
      return {
        studentId: student.studentId,
        name: student.name,
        className: student.className,
        status: dayStatuses.get(student.studentId) || null,
        sessions: total.sessions,
        present: total.present,
        attendancePercent: attendancePercent(total.present, total.sessions),
      };
    });
    const ranked = mergeSort(rows, byRateThenStudentId);
    const present = currentDay.filter((record) => record.status === 'Present').length;
    const absent = currentDay.filter((record) => record.status === 'Absent').length;
    const sessionDays = new HashTable();
    for (const record of allAttendance) sessionDays.set(record.date.toISOString().slice(0, 10), true);

    return NextResponse.json({
      date: requestedDate,
      students: ranked,
      summary: {
        total: students.length,
        present,
        absent,
        unmarked: students.length - currentDay.length,
        sessions: sessionDays.size,
      },
      algorithms: { ranking: 'Merge Sort', lookup: 'Hash Table', exactIdSearch: 'Binary Search' },
    });
  } catch (error) {
    logDatabaseError('attendance:list', error);
    return jsonError(attendanceErrorMessage(error), readErrorStatus(error));
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const date = body.date;
    const records = body.records;
    if (!isValidDate(date)) return jsonError('Date must use YYYY-MM-DD format.', 400);
    if (!Array.isArray(records) || records.length === 0)
      return jsonError('Provide at least one attendance record.', 400);
    if (
      records.some(
        (record) =>
          !record || typeof record.studentId !== 'string' || ![null, 'Present', 'Absent'].includes(record.status),
      )
    ) {
      return jsonError('Each record needs a student ID and a Present, Absent, or null status.', 400);
    }

    await connectToDatabase();
    const students = await Student.find({
      status: 'Active',
      studentId: { $in: records.map((record) => record.studentId) },
    })
      .select('_id studentId')
      .lean();
    const studentLookup = new HashTable();
    for (const student of students) studentLookup.set(student.studentId, student._id);

    const unknownId = binarySearch(
      mergeSort(records, byStudentId),
      records.find((record) => !studentLookup.has(record.studentId))?.studentId || '',
      (record) => record.studentId,
    );
    if (unknownId) return jsonError(`Unknown or inactive student ID: ${unknownId.studentId}.`, 400);

    const unique = new HashTable();
    for (const record of records) {
      if (unique.has(record.studentId)) return jsonError(`Duplicate attendance entry for ${record.studentId}.`, 400);
      unique.set(record.studentId, record);
    }

    const day = startOfUtcDay(date);
    const operations = records.map((record) => {
      const student = studentLookup.get(record.studentId);
      if (record.status === null) return { deleteOne: { filter: { student, date: day } } };
      return {
        updateOne: {
          filter: { student, date: day },
          update: { $set: { status: record.status }, $setOnInsert: { student, date: day } },
          upsert: true,
        },
      };
    });
    const result = await Attendance.bulkWrite(operations, { ordered: true });
    return NextResponse.json({
      success: true,
      saved: result.upsertedCount + result.modifiedCount + result.deletedCount,
      date,
    });
  } catch (error) {
    logDatabaseError('attendance:save', error);
    return jsonError(attendanceErrorMessage(error), writeErrorStatus(error));
  }
}
