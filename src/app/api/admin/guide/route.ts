import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { getSessionUser } from '@/lib/session';
import { isAdminUser } from '@/lib/admin';
export async function POST(req: NextRequest) {
  const username = await getSessionUser();
  if (!username || !(await isAdminUser(username))) return NextResponse.json({ error: '관리자 권한이 필요합니다.' }, { status: 403 });
  const { content } = await req.json();
  await adminDb.collection('site_settings').doc('guide').set({ content: String(content || ''), updatedAt: Date.now(), updatedBy: username });
  return NextResponse.json({ ok: true });
}
