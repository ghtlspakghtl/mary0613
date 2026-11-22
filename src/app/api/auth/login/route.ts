import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { adminDb } from '@/lib/firebaseAdmin';
import { createSession } from '@/lib/session';
import { isAdminUser } from '@/lib/admin';
import { FieldValue } from 'firebase-admin/firestore';

const MAX_FAILED_ATTEMPTS = 5;

function getClientIp(req: NextRequest): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    return xff.split(',')[0].trim();
  }
  return req.headers.get('x-real-ip') || (req as NextRequest & { ip?: string }).ip || 'unknown';
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { username, password, loginMethod } = body;
    const cleanId = String(username || '').trim().toLowerCase();
    const method = String(loginMethod || 'password').trim();
    const ip = getClientIp(req);
    const userAgent = req.headers.get('user-agent') || 'unknown';

    if (!cleanId || !password) {
      return NextResponse.json({ error: '아이디와 비밀번호를 입력해주세요.' }, { status: 400 });
    }

    const userRef = adminDb.collection('web_users').doc(cleanId);
    const snap = await userRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: '아이디 또는 비밀번호가 틀렸습니다.' }, { status: 401 });
    }

    const data = snap.data()!;
    const ok = await bcrypt.compare(String(password || ''), data.passwordHash);
    if (!ok) {
      const prevAttempts = Number(data.failedLoginAttempts || 0);
      const nextAttempts = prevAttempts + 1;

      await userRef.update({
        failedLoginAttempts: nextAttempts,
        lastFailedLoginAt: Date.now(),
        lastFailedLoginIp: ip,
      });

      if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
        await adminDb.collection('login_security_alerts').add({
          username: cleanId,
          attempts: nextAttempts,
          ip,
          loginMethod: method,
          userAgent,
          createdAt: FieldValue.serverTimestamp(),
          createdAtMs: Date.now(),
        });
      }

      return NextResponse.json(
        { error: `아이디 또는 비밀번호가 틀렸습니다. (${nextAttempts}/${MAX_FAILED_ATTEMPTS}회 실패)` },
        { status: 401 }
      );
    }

    if (data.failedLoginAttempts) {
      await userRef.update({ failedLoginAttempts: 0 });
    }

    await createSession(cleanId);
    const admin = await isAdminUser(cleanId);
    return NextResponse.json({ ok: true, username: cleanId, isAdmin: admin });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '서버 오류' }, { status: 500 });
  }
}