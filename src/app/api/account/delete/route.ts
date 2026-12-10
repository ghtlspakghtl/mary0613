import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { adminDb } from '@/lib/firebaseAdmin';
import { getSessionUser, clearSession } from '@/lib/session';

export async function POST(req: NextRequest) {
  const username = await getSessionUser();
  if (!username) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  const { password } = await req.json();
  const ref = adminDb.collection('web_users').doc(username);
  const snap = await ref.get();
  if (!snap.exists || !(await bcrypt.compare(String(password || ''), snap.data()?.passwordHash))) {
    return NextResponse.json({ error: '비밀번호가 올바르지 않습니다.' }, { status: 400 });
  }
  const discordId = snap.data()?.discordId;
  await ref.delete();
  if (discordId) await adminDb.collection('users').doc(discordId).set({ webAccountDeletedAt: Date.now() }, { merge: true });
  clearSession();
  return NextResponse.json({ ok: true });
}
