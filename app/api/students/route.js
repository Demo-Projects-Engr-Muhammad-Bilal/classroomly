import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from '@/lib/server/db';
import { jsonError, logDatabaseError, readErrorStatus, withStringId, writeErrorStatus } from '@/lib/server/http';
import { studentErrorMessage } from '@/lib/server/students';
import Student from '@/models/Student';
import User from '@/models/User';

export const runtime = 'nodejs';

const PASSWORD_MIN_LENGTH = 10;
const PASSWORD_MAX_BYTES = 72;

export async function GET() {
  try {
    await connectToDatabase();
    const students = await Student.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ students: students.map(withStringId) });
  } catch (error) {
    logDatabaseError('students:list', error);
    return jsonError(studentErrorMessage(error), readErrorStatus(error));
  }
}

export async function POST(request) {
  let createdStudentId;
  try {
    const body = await request.json();
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < PASSWORD_MIN_LENGTH || Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES) {
      return jsonError('Set a student password of 10–72 bytes.', 400);
    }

    await connectToDatabase();
    const email = String(body.email || '')
      .trim()
      .toLowerCase();
    if (await User.exists({ email })) return jsonError('An account already uses this email.', 409);

    const student = await Student.create({
      studentId: body.studentId,
      name: body.name,
      email: body.email,
      className: body.className,
      status: body.status || 'Active',
    });
    createdStudentId = student._id;
    await User.create({
      name: student.name,
      email: student.email,
      passwordHash: await bcrypt.hash(password, 12),
      role: 'student',
      student: student._id,
    });
    return NextResponse.json({ student: withStringId(student.toObject()) }, { status: 201 });
  } catch (error) {
    if (createdStudentId) await Student.deleteOne({ _id: createdStudentId }).catch(() => {});
    logDatabaseError('students:create', error);
    return jsonError(studentErrorMessage(error), writeErrorStatus(error));
  }
}
