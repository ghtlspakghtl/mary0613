import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { adminDb } from '@/lib/firebaseAdmin';
import { clearSession } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { username, code, newPassword } = await req.json();
  const cleanId = String(username || '').trim().toLowerCase();
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanId || !cleanCode || String(newPassword || '').length < 6) return NextResponse.json({ error: '아이디, 재설정 키, 새 비밀번호를 확인해주세요.' }, { status: 400 });
  const keyRef = adminDb.collection('passwordResetKeys').doc(cleanCode);
  const keySnap = await keyRef.get();
  if (!keySnap.exists) return NextResponse.json({ error: '유효하지 않은 재설정 키입니다.' }, { status: 400 });
  const key = keySnap.data()!;
  const expiresAt = typeof key.expiresAt === 'number' ? key.expiresAt : key.expiresAt?.toMillis?.() ?? null;
  if (key.used || (expiresAt !== null && Date.now() > expiresAt)) return NextResponse.json({ error: '만료되었거나 이미 사용된 키입니다.' }, { status: 400 });
  const userRef = adminDb.collection('web_users').doc(cleanId);
  const userSnap = await userRef.get();
  if (!userSnap.exists || String(userSnap.data()?.discordId || '') !== String(key.issuedForDiscordId || '')) return NextResponse.json({ error: '재설정 키의 디스코드 계정과 웹 계정이 일치하지 않습니다.' }, { status: 400 });
  await userRef.update({ passwordHash: await bcrypt.hash(String(newPassword), 10), passwordResetAt: Date.now() });
  await keyRef.update({ used: true, usedByWebUsername: cleanId, usedAt: Date.now() });
  clearSession();
  return NextResponse.json({ ok: true });
}
