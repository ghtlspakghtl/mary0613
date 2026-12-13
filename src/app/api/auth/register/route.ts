import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { adminDb } from '@/lib/firebaseAdmin';
import { createSession } from '@/lib/session';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();
    const cleanId = String(username || '').trim().toLowerCase();

    if (!/^[a-z0-9_]{3,20}$/.test(cleanId)) {
      return NextResponse.json({ error: '아이디는 영문/숫자/_ 3~20자만 가능합니다.' }, { status: 400 });
    }
    if (!password || String(password).length < 6) {
      return NextResponse.json({ error: '비밀번호는 6자 이상으로 해주세요.' }, { status: 400 });
    }

    const userRef = adminDb.collection('web_users').doc(cleanId);
    const snap = await userRef.get();
    if (snap.exists) {
      return NextResponse.json({ error: '이미 사용 중인 아이디입니다.' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const counterRef = adminDb.collection('site_settings').doc('signup_counter');
    let signupOrder = 0;
    await adminDb.runTransaction(async (tx) => {
      const counterSnap = await tx.get(counterRef);
      signupOrder = Number(counterSnap.data()?.value || 0) + 1;
      tx.set(counterRef, { value: signupOrder }, { merge: true });
      tx.set(userRef, { username: cleanId, passwordHash, discordId: null, signupOrder, createdAt: Date.now() });
    });

    await createSession(cleanId);
    return NextResponse.json({ ok: true, username: cleanId, signupOrder });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '서버 오류' }, { status: 500 });
  }
}
