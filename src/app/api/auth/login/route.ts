import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { adminDb } from '@/lib/firebaseAdmin';
import { createSession } from '@/lib/session';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();
    const cleanId = String(username || '').trim().toLowerCase();

    const snap = await adminDb.collection('web_users').doc(cleanId).get();
    if (!snap.exists) {
      return NextResponse.json({ error: '아이디 또는 비밀번호가 틀렸습니다.' }, { status: 401 });
    }

    const data = snap.data()!;
    const ok = await bcrypt.compare(String(password || ''), data.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: '아이디 또는 비밀번호가 틀렸습니다.' }, { status: 401 });
    }

    await createSession(cleanId);
    return NextResponse.json({ ok: true, username: cleanId });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '서버 오류' }, { status: 500 });
  }
}