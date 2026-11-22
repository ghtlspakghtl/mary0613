import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { getSessionUser } from '@/lib/session';
import { isAdminUser } from '@/lib/admin';

export async function GET() {
  try {
    const username = await getSessionUser();
    if (!username) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    const allowed = await isAdminUser(username);
    if (!allowed) {
      return NextResponse.json({ error: '관리자 권한이 없습니다.' }, { status: 403 });
    }

    const ordersSnap = await adminDb
      .collection('orders')
      .orderBy('createdAt', 'desc')
      .limit(100)
      .get();

    const alertsSnap = await adminDb
      .collection('login_security_alerts')
      .orderBy('createdAtMs', 'desc')
      .limit(100)
      .get();

    const purchases = ordersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const alerts = alertsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    return NextResponse.json({ ok: true, purchases, alerts });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '관리자 데이터 조회 실패' }, { status: 500 });
  }
}