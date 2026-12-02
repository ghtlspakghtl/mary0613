import { cookies } from 'next/headers';
import { COOKIE_NAME, SESSION_MAX_AGE, signSession, verifySession } from '@/lib/sessionToken';

export async function createSession(username: string) {
  const token = await signSession(username);
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
}

export async function getSessionUser(): Promise<string | null> {
  return verifySession(cookies().get(COOKIE_NAME)?.value);
}

export function clearSession() {
  cookies().delete(COOKIE_NAME);
}
