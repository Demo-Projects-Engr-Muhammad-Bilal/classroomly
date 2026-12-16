import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose/jwt/verify';
import { ROLES, SESSION_COOKIE, SESSION_ISSUER } from '@/lib/session';

async function sessionRole(request) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret || new TextEncoder().encode(secret).length < 32) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), { issuer: SESSION_ISSUER });
    return ROLES.includes(payload.role) ? payload.role : null;
  } catch {
    return null;
  }
}

export async function middleware(request) {
  const path = request.nextUrl.pathname;
  const role = await sessionRole(request);
  const isApi = path.startsWith('/api/');
  const wantsStudent = path === '/student' || path.startsWith('/api/student/');
  const wantsTeacher =
    path === '/' ||
    path.startsWith('/attendance') ||
    path === '/analytics' ||
    path.startsWith('/api/analytics') ||
    path.startsWith('/api/students') ||
    path.startsWith('/api/attendance');

  if (path === '/login' || path === '/signup') {
    if (role) return NextResponse.redirect(new URL(role === 'student' ? '/student' : '/', request.url));
    return NextResponse.next();
  }
  if (!wantsStudent && !wantsTeacher) return NextResponse.next();

  if (!role) {
    if (isApi) return NextResponse.json({ error: 'Please sign in to continue.' }, { status: 401 });
    return NextResponse.redirect(new URL('/login', request.url));
  }
  if (wantsStudent && role !== 'student') {
    if (isApi) return NextResponse.json({ error: 'Student access required.' }, { status: 403 });
    return NextResponse.redirect(new URL('/', request.url));
  }
  if (wantsTeacher && role !== 'teacher') {
    if (isApi) return NextResponse.json({ error: 'Teacher access required.' }, { status: 403 });
    return NextResponse.redirect(new URL('/student', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/attendance/:path*',
    '/analytics/:path*',
    '/student/:path*',
    '/api/analytics/:path*',
    '/api/students/:path*',
    '/api/attendance/:path*',
    '/api/student/:path*',
    '/login',
    '/signup',
  ],
};
