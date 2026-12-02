// Edge(미들웨어)와 Node(API) 양쪽에서 쓰는 세션 토큰 유틸. next/headers 를 import 하지 말 것.
import { SignJWT, jwtVerify } from 'jose';

export const COOKIE_NAME = 'mary_shop_session';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function getSecret() {
  const raw = process.env.SESSION_SECRET;
  if (!raw) {
    if (process.env.NODE_ENV === 'production') {
      // 운영에서 기본값으로 서명하면 세션 위조가 가능하므로 막는다
      throw new Error('SESSION_SECRET 환경변수가 설정되지 않았습니다.');
    }
    return new TextEncoder().encode('dev-only-insecure-secret');
  }
  return new TextEncoder().encode(raw);
}

export async function signSession(username: string) {
  return new SignJWT({ username })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(getSecret());
}

export async function verifySession(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return typeof payload.username === 'string' ? payload.username : null;
  } catch {
    return null;
  }
}
