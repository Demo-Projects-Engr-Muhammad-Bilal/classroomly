import { SignJWT } from 'jose/jwt/sign';
import { jwtVerify } from 'jose/jwt/verify';
import { cookies } from 'next/headers';
import User from '@/models/User';
import { connectToDatabase } from '@/lib/server/db';
import { ROLES, SESSION_COOKIE, SESSION_ISSUER, SESSION_MAX_AGE_SECONDS } from '@/lib/session';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
};

function signingKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('AUTH_SECRET is missing or shorter than 32 characters.');
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(user) {
  return new SignJWT({ role: user.role, studentId: user.student?.toString() || null })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(SESSION_ISSUER)
    .setSubject(user._id.toString())
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(signingKey());
}

export async function verifySessionToken(token) {
  const { payload } = await jwtVerify(token, signingKey(), { issuer: SESSION_ISSUER });
  if (!ROLES.includes(payload.role) || typeof payload.sub !== 'string') return null;
  return payload;
}

export async function getCurrentUser() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const session = await verifySessionToken(token);
    if (!session) return null;
    await connectToDatabase();
    const user = await User.findById(session.sub).select('name email role student').lean();
    if (!user || user.role !== session.role) return null;
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      student: user.student?.toString() || null,
    };
  } catch {
    return null;
  }
}

export function setSessionCookie(response, token) {
  response.cookies.set(SESSION_COOKIE, token, { ...cookieOptions, maxAge: SESSION_MAX_AGE_SECONDS });
}

export function clearSessionCookie(response) {
  response.cookies.set(SESSION_COOKIE, '', { ...cookieOptions, maxAge: 0 });
}

export function publicUser(user) {
  return { name: user.name, email: user.email, role: user.role };
}
