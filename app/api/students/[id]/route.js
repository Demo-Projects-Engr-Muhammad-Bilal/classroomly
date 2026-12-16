import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/server/db';
import { jsonError, logDatabaseError, readErrorStatus, withStringId, writeErrorStatus } from '@/lib/server/http';
import { STUDENT_FIELDS, studentErrorMessage } from '@/lib/server/students';
import Attendance from '@/models/Attendance';
import Student from '@/models/Student';
import User from '@/models/User';

export const runtime = 'nodejs';

export async function PATCH(request, { params }) {
  if (!mongoose.isValidObjectId(params.id)) return jsonError('Invalid student ID.', 400);
  try {
    const body = await request.json();
    const update = Object.fromEntries(Object.entries(body).filter(([key]) => STUDENT_FIELDS.includes(key)));
    if (typeof update.email === 'string') update.email = update.email.trim().toLowerCase();

    await connectToDatabase();
    if (update.email && (await User.exists({ email: update.email, student: { $ne: params.id } }))) {
      return jsonError('An account already uses this email.', 409);
    }
    const student = await Student.findByIdAndUpdate(params.id, update, { new: true, runValidators: true });
    if (!student) return jsonError('Student not found.', 404);

    await User.updateOne({ student: student._id }, { $set: { name: student.name, email: student.email } });
    return NextResponse.json({ student: withStringId(student.toObject()) });
  } catch (error) {
    logDatabaseError('students:update', error);
    return jsonError(studentErrorMessage(error), writeErrorStatus(error));
  }
}

export async function DELETE(_request, { params }) {
  if (!mongoose.isValidObjectId(params.id)) return jsonError('Invalid student ID.', 400);
  try {
    await connectToDatabase();
    const student = await Student.findByIdAndDelete(params.id);
    if (!student) return jsonError('Student not found.', 404);

    await Promise.all([Attendance.deleteMany({ student: student._id }), User.deleteOne({ student: student._id })]);
    return NextResponse.json({ success: true });
  } catch (error) {
    logDatabaseError('students:delete', error);
    return jsonError(studentErrorMessage(error), readErrorStatus(error));
  }
}
