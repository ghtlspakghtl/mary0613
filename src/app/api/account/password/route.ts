import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { adminDb } from '@/lib/firebaseAdmin';
import { getSessionUser } from '@/lib/session';

export async function POST(req: NextRequest) {
  const username = await getSessionUser();
  if (!username) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  const { currentPassword, newPassword } = await req.json();
  if (!newPassword || String(newPassword).length < 6) return NextResponse.json({ error: '새 비밀번호는 6자 이상이어야 합니다.' }, { status: 400 });
  const ref = adminDb.collection('web_users').doc(username);
  const snap = await ref.get();
  if (!snap.exists || !(await bcrypt.compare(String(currentPassword || ''), snap.data()?.passwordHash))) {
    return NextResponse.json({ error: '현재 비밀번호가 올바르지 않습니다.' }, { status: 400 });
  }
  await ref.update({ passwordHash: await bcrypt.hash(String(newPassword), 10) });
  return NextResponse.json({ ok: true });
}
