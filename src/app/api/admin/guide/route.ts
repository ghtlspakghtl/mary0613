import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { getSessionUser } from '@/lib/session';
import { isAdminUser } from '@/lib/admin';
export async function POST(req: NextRequest) {
  try {
    const username = await getSessionUser();
    if (!username || !(await isAdminUser(username))) return NextResponse.json({ error: '관리자 권한이 필요합니다.' }, { status: 403 });
    const body = await req.json();
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    await adminDb.collection('site_settings').doc('guide').set({ content, updatedAt: Date.now(), updatedBy: username }, { merge: true });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Guide save failed:', error);
    return NextResponse.json({ error: '이용 안내 저장 중 서버 오류가 발생했습니다.' }, { status: 500 });
  }
}
