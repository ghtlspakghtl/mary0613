import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { getSessionUser } from '@/lib/session';
import { isAdminUser } from '@/lib/admin';

export async function GET(req: NextRequest) {
  const admin = await getSessionUser();
  if (!admin || !(await isAdminUser(admin))) return NextResponse.json({ error: '관리자 권한이 필요합니다.' }, { status: 403 });
  const q = new URL(req.url).searchParams.get('q')?.trim() || '';
  if (!q) return NextResponse.json({ users: [] });
  const byId = await adminDb.collection('web_users').doc(q.toLowerCase()).get();
  if (byId.exists) return NextResponse.json({ users: [{ id: byId.id, ...byId.data(), passwordHash: undefined }] });
  const order = Number(q);
  if (!Number.isInteger(order)) return NextResponse.json({ users: [] });
  const snap = await adminDb.collection('web_users').where('signupOrder', '==', order).limit(20).get();
  return NextResponse.json({ users: snap.docs.map((d) => ({ id: d.id, ...d.data(), passwordHash: undefined })) });
}
