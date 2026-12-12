import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { adminDb } from '@/lib/firebaseAdmin';
import { getSessionUser } from '@/lib/session';
import { isAdminUser } from '@/lib/admin';

export async function POST(req: NextRequest) {
  const admin = await getSessionUser();
  if (!admin || !(await isAdminUser(admin))) return NextResponse.json({ error: '관리자 권한이 필요합니다.' }, { status: 403 });
  const { username, newPassword } = await req.json();
  const cleanId = String(username || '').trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(cleanId) || String(newPassword || '').length < 6) return NextResponse.json({ error: '아이디 형식 또는 새 비밀번호가 올바르지 않습니다.' }, { status: 400 });
  const ref = adminDb.collection('web_users').doc(cleanId);
  if (!(await ref.get()).exists) return NextResponse.json({ error: '존재하지 않는 계정입니다.' }, { status: 404 });
  await ref.update({ passwordHash: await bcrypt.hash(String(newPassword), 10), passwordResetBy: admin, passwordResetAt: Date.now() });
  return NextResponse.json({ ok: true });
}
