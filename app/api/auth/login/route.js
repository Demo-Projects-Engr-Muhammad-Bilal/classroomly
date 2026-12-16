import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { createSessionToken, publicUser, setSessionCookie } from '@/lib/server/auth';
import { connectToDatabase } from '@/lib/server/db';
import { jsonError } from '@/lib/server/http';
import User from '@/models/User';

export const runtime = 'nodejs';

function isConfigurationError(error) {
  return Boolean(error?.message?.includes('AUTH_SECRET') || error?.message?.includes('MONGODB_URI'));
}

export async function POST(request) {
  try {
    const { email, password } = await request.json();
    const cleanEmail = String(email || '')
      .trim()
      .toLowerCase();
    if (!cleanEmail || typeof password !== 'string' || !password)
      return jsonError('Enter your email and password.', 400);

    await connectToDatabase();
    const user = await User.findOne({ email: cleanEmail }).select('+passwordHash name email role student');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return jsonError('Email or password is incorrect.', 401);
    }

    const response = NextResponse.json({ user: publicUser(user) });
    setSessionCookie(response, await createSessionToken(user));
    return response;
  } catch (error) {
    if (isConfigurationError(error)) return jsonError(error.message, 503);
    return jsonError('Sign-in is temporarily unavailable. Try again.', 500);
  }
}
